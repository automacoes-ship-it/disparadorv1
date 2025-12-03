const express = require('express');
const cors = require('cors');
const path = require('path');
const initSqlJs = require('sql.js');
const multer = require('multer');
const Papa = require('papaparse');
const XLSX = require('xlsx');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_change_in_production';

// Configuração do multer para upload de arquivos
const upload = multer({ dest: 'uploads/' });

// Variável global para o banco de dados
let db = null;
const DB_PATH = './whatsapp_disparo.db';

// Função para salvar o banco no disco
const saveDatabase = () => {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  }
};

// Inicializa o banco de dados
const initDatabase = async () => {
  const SQL = await initSqlJs();
  
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
    console.log('📂 Banco de dados carregado do disco');
  } else {
    db = new SQL.Database();
    console.log('📂 Novo banco de dados criado');
  }

  // Tabela de empresas/usuários
  db.run(`
    CREATE TABLE IF NOT EXISTS companies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      logo_url TEXT,
      api_token TEXT,
      api_endpoint TEXT DEFAULT 'https://meuzapweb.uazapi.com/send/text',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabela de categorias
  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      color TEXT DEFAULT '#6B7280',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (company_id) REFERENCES companies(id),
      UNIQUE(company_id, name)
    )
  `);

  // Tabela de templates de mensagem
  db.run(`
    CREATE TABLE IF NOT EXISTS templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (company_id) REFERENCES companies(id)
    )
  `);

  // Tabela de contatos (com company_id)
  db.run(`
    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      status_message TEXT DEFAULT 'Aguardando envio',
      last_sent_at TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (company_id) REFERENCES companies(id),
      UNIQUE(company_id, phone)
    )
  `);

  // Tabela de relacionamento contato-categoria (muitos para muitos)
  db.run(`
    CREATE TABLE IF NOT EXISTS contact_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      contact_id INTEGER NOT NULL,
      category_id INTEGER NOT NULL,
      FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
      UNIQUE(contact_id, category_id)
    )
  `);

  // Tabela de histórico de envios
  db.run(`
    CREATE TABLE IF NOT EXISTS send_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_id INTEGER NOT NULL,
      contact_id INTEGER,
      message TEXT,
      status TEXT,
      error_message TEXT,
      sent_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (company_id) REFERENCES companies(id),
      FOREIGN KEY (contact_id) REFERENCES contacts(id)
    )
  `);

  // Tabela de campanhas/disparos
  db.run(`
    CREATE TABLE IF NOT EXISTS campaigns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_id INTEGER NOT NULL,
      name TEXT,
      message TEXT,
      total_contacts INTEGER DEFAULT 0,
      sent_count INTEGER DEFAULT 0,
      failed_count INTEGER DEFAULT 0,
      status TEXT DEFAULT 'pending',
      started_at TEXT,
      finished_at TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (company_id) REFERENCES companies(id)
    )
  `);

  // Tabela de configurações por empresa
  db.run(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_id INTEGER NOT NULL,
      key TEXT NOT NULL,
      value TEXT,
      FOREIGN KEY (company_id) REFERENCES companies(id),
      UNIQUE(company_id, key)
    )
  `);

  // Tabela de tokens de recuperação de senha
  db.run(`
    CREATE TABLE IF NOT EXISTS password_resets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_id INTEGER NOT NULL,
      token TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      used INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (company_id) REFERENCES companies(id)
    )
  `);

  saveDatabase();
};

// Helper para executar queries
const runQuery = (sql, params = []) => {
  try {
    db.run(sql, params);
    saveDatabase();
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const getAll = (sql, params = []) => {
  try {
    const stmt = db.prepare(sql);
    if (params.length > 0) stmt.bind(params);
    
    const results = [];
    while (stmt.step()) {
      results.push(stmt.getAsObject());
    }
    stmt.free();
    return results;
  } catch (error) {
    console.error('Query error:', error);
    return [];
  }
};

const getOne = (sql, params = []) => {
  const results = getAll(sql, params);
  return results.length > 0 ? results[0] : null;
};

const getLastInsertId = () => {
  const result = getOne('SELECT last_insert_rowid() as id');
  return result ? result.id : null;
};

// Middleware de autenticação
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, error: 'Token não fornecido' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ success: false, error: 'Token inválido ou expirado' });
    }
    req.companyId = decoded.companyId;
    req.company = decoded;
    next();
  });
};

// Middlewares
app.use(cors());
app.use(express.json());

// Servir arquivos estáticos do React em produção
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'client/dist')));
}

// ============ ROTAS PÚBLICAS (SEM AUTH) ============

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Registro de empresa
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, error: 'Nome, email e senha são obrigatórios' });
  }

  if (password.length < 6) {
    return res.status(400).json({ success: false, error: 'Senha deve ter no mínimo 6 caracteres' });
  }

  try {
    // Verifica se email já existe
    const existing = getOne('SELECT id FROM companies WHERE email = ?', [email.toLowerCase()]);
    if (existing) {
      return res.status(400).json({ success: false, error: 'Este email já está cadastrado' });
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insere a empresa
    db.run(
      'INSERT INTO companies (name, email, password) VALUES (?, ?, ?)',
      [name.trim(), email.toLowerCase().trim(), hashedPassword]
    );
    saveDatabase();

    // Busca o ID da empresa recém criada
    const newCompany = getOne('SELECT id, name, email FROM companies WHERE email = ?', [email.toLowerCase().trim()]);
    
    if (!newCompany) {
      return res.status(500).json({ success: false, error: 'Erro ao criar empresa' });
    }

    console.log('Nova empresa criada:', newCompany);

    // Gera token JWT
    const token = jwt.sign(
      { companyId: newCompany.id, name: newCompany.name, email: newCompany.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Empresa cadastrada com sucesso',
      token,
      company: {
        id: newCompany.id,
        name: newCompany.name,
        email: newCompany.email
      }
    });
  } catch (error) {
    console.error('Erro no registro:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, error: 'Email e senha são obrigatórios' });
  }

  try {
    const company = getOne('SELECT * FROM companies WHERE email = ?', [email.toLowerCase()]);
    
    if (!company) {
      return res.status(401).json({ success: false, error: 'Email ou senha incorretos' });
    }

    const validPassword = await bcrypt.compare(password, company.password);
    if (!validPassword) {
      return res.status(401).json({ success: false, error: 'Email ou senha incorretos' });
    }

    // Gera token JWT
    const token = jwt.sign(
      { companyId: company.id, name: company.name, email: company.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      token,
      company: {
        id: company.id,
        name: company.name,
        email: company.email,
        logo_url: company.logo_url,
        api_token: company.api_token,
        api_endpoint: company.api_endpoint
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Solicitar recuperação de senha
app.post('/api/auth/forgot-password', (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ success: false, error: 'Email é obrigatório' });
  }

  try {
    const company = getOne('SELECT id FROM companies WHERE email = ?', [email.toLowerCase()]);
    
    if (!company) {
      // Por segurança, não informamos se o email existe ou não
      return res.json({ success: true, message: 'Se o email existir, você receberá instruções para recuperação' });
    }

    // Gera token de recuperação
    const resetToken = require('crypto').randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 3600000).toISOString(); // 1 hora

    runQuery(
      'INSERT INTO password_resets (company_id, token, expires_at) VALUES (?, ?, ?)',
      [company.id, resetToken, expiresAt]
    );

    // Aqui você implementaria o envio de email
    // Por enquanto, retornamos o token (em produção, envie por email)
    res.json({
      success: true,
      message: 'Se o email existir, você receberá instruções para recuperação',
      // Remova a linha abaixo em produção!
      _dev_reset_token: resetToken
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Resetar senha
app.post('/api/auth/reset-password', async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res.status(400).json({ success: false, error: 'Token e nova senha são obrigatórios' });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({ success: false, error: 'Senha deve ter no mínimo 6 caracteres' });
  }

  try {
    const resetRecord = getOne(
      'SELECT * FROM password_resets WHERE token = ? AND used = 0 AND expires_at > ?',
      [token, new Date().toISOString()]
    );

    if (!resetRecord) {
      return res.status(400).json({ success: false, error: 'Token inválido ou expirado' });
    }

    // Hash da nova senha
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Atualiza a senha
    runQuery('UPDATE companies SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [hashedPassword, resetRecord.company_id]);

    // Marca token como usado
    runQuery('UPDATE password_resets SET used = 1 WHERE id = ?', [resetRecord.id]);

    res.json({ success: true, message: 'Senha alterada com sucesso' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============ ROTAS PROTEGIDAS (COM AUTH) ============

// Verificar token / Obter perfil
app.get('/api/auth/me', authenticateToken, (req, res) => {
  try {
    const company = getOne('SELECT id, name, email, logo_url, api_token, api_endpoint, created_at FROM companies WHERE id = ?', [req.companyId]);
    
    if (!company) {
      return res.status(404).json({ success: false, error: 'Empresa não encontrada' });
    }

    res.json({ success: true, company });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Atualizar perfil
app.put('/api/auth/profile', authenticateToken, async (req, res) => {
  const { name, logo_url, api_token, api_endpoint } = req.body;

  console.log('Atualizando perfil para company:', req.companyId);
  console.log('Dados recebidos:', { name, logo_url, api_token, api_endpoint });

  try {
    // Atualiza cada campo individualmente para garantir que funcione
    if (name !== undefined && name !== '') {
      db.run('UPDATE companies SET name = ? WHERE id = ?', [name.trim(), req.companyId]);
    }
    if (logo_url !== undefined) {
      db.run('UPDATE companies SET logo_url = ? WHERE id = ?', [logo_url, req.companyId]);
    }
    if (api_token !== undefined) {
      db.run('UPDATE companies SET api_token = ? WHERE id = ?', [api_token, req.companyId]);
    }
    if (api_endpoint !== undefined && api_endpoint !== '') {
      db.run('UPDATE companies SET api_endpoint = ? WHERE id = ?', [api_endpoint, req.companyId]);
    }
    
    db.run('UPDATE companies SET updated_at = CURRENT_TIMESTAMP WHERE id = ?', [req.companyId]);
    
    // Salva o banco
    saveDatabase();

    const company = getOne('SELECT id, name, email, logo_url, api_token, api_endpoint FROM companies WHERE id = ?', [req.companyId]);
    
    console.log('Perfil atualizado:', company);

    res.json({ success: true, message: 'Perfil atualizado', company });
  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Alterar senha
app.put('/api/auth/password', authenticateToken, async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, error: 'Senha atual e nova senha são obrigatórias' });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({ success: false, error: 'Nova senha deve ter no mínimo 6 caracteres' });
  }

  try {
    const company = getOne('SELECT password FROM companies WHERE id = ?', [req.companyId]);
    
    const validPassword = await bcrypt.compare(currentPassword, company.password);
    if (!validPassword) {
      return res.status(401).json({ success: false, error: 'Senha atual incorreta' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    runQuery('UPDATE companies SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [hashedPassword, req.companyId]);

    res.json({ success: true, message: 'Senha alterada com sucesso' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============ CONTATOS ============

// Listar contatos da empresa com categorias
app.get('/api/contacts', authenticateToken, (req, res) => {
  try {
    const contacts = getAll('SELECT * FROM contacts WHERE company_id = ? ORDER BY created_at DESC', [req.companyId]);
    
    // Buscar categorias de cada contato
    const contactsWithCategories = contacts.map(contact => {
      const categories = getAll(`
        SELECT c.id, c.name, c.color FROM categories c
        INNER JOIN contact_categories cc ON c.id = cc.category_id
        WHERE cc.contact_id = ?
      `, [contact.id]);
      return { ...contact, categories };
    });
    
    res.json({ success: true, contacts: contactsWithCategories });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Buscar contato por ID
app.get('/api/contacts/:id', authenticateToken, (req, res) => {
  try {
    const contact = getOne('SELECT * FROM contacts WHERE id = ? AND company_id = ?', [req.params.id, req.companyId]);
    if (!contact) {
      return res.status(404).json({ success: false, error: 'Contato não encontrado' });
    }
    res.json({ success: true, contact });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Adicionar contato
app.post('/api/contacts', authenticateToken, (req, res) => {
  const { name, phone } = req.body;
  
  if (!name || !phone) {
    return res.status(400).json({ success: false, error: 'Nome e telefone são obrigatórios' });
  }

  try {
    let cleanPhone = phone.toString().replace(/\D/g, '');
    if (!cleanPhone.startsWith('55') && cleanPhone.length <= 11) {
      cleanPhone = '55' + cleanPhone;
    }

    const existing = getOne('SELECT id FROM contacts WHERE phone = ? AND company_id = ?', [cleanPhone, req.companyId]);
    
    if (existing) {
      runQuery('UPDATE contacts SET name = ?, updated_at = CURRENT_TIMESTAMP WHERE phone = ? AND company_id = ?', [name.trim(), cleanPhone, req.companyId]);
    } else {
      runQuery('INSERT INTO contacts (company_id, name, phone) VALUES (?, ?, ?)', [req.companyId, name.trim(), cleanPhone]);
    }
    
    res.json({ success: true, message: 'Contato salvo com sucesso' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Upload de planilha
app.post('/api/contacts/upload', authenticateToken, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: 'Nenhum arquivo enviado' });
  }

  try {
    const filePath = req.file.path;
    const fileName = req.file.originalname;
    let data = [];

    if (fileName.endsWith('.csv')) {
      const fileContent = fs.readFileSync(filePath, 'utf-8');
      const parsed = Papa.parse(fileContent, { header: true, skipEmptyLines: true });
      data = parsed.data;
    } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
      const workbook = XLSX.readFile(filePath);
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      data = XLSX.utils.sheet_to_json(firstSheet);
    } else {
      fs.unlinkSync(filePath);
      return res.status(400).json({ success: false, error: 'Formato não suportado' });
    }

    let imported = 0;
    let skipped = 0;

    for (const row of data) {
      const name = row.Nome || row.nome || row.Name || row.name || '';
      let phone = row.Telefone || row.telefone || row.Phone || row.phone || row.Celular || row.celular || '';
      const categoryStr = row.Categoria || row.categoria || row.Category || row.category || row.Categorias || row.categorias || '';
      
      phone = phone.toString().replace(/\D/g, '');
      
      if (phone.length < 10 || phone.length > 13) {
        skipped++;
        continue;
      }
      
      if (!phone.startsWith('55')) {
        phone = '55' + phone;
      }

      let contactId;
      const existing = getOne('SELECT id FROM contacts WHERE phone = ? AND company_id = ?', [phone, req.companyId]);
      
      if (existing) {
        db.run('UPDATE contacts SET name = ?, updated_at = CURRENT_TIMESTAMP WHERE phone = ? AND company_id = ?', 
          [name.trim() || 'Sem nome', phone, req.companyId]);
        contactId = existing.id;
      } else {
        db.run('INSERT INTO contacts (company_id, name, phone) VALUES (?, ?, ?)', 
          [req.companyId, name.trim() || 'Sem nome', phone]);
        const newContact = getOne('SELECT id FROM contacts WHERE phone = ? AND company_id = ?', [phone, req.companyId]);
        contactId = newContact ? newContact.id : null;
      }

      // Processar categorias (separadas por vírgula)
      if (contactId && categoryStr) {
        const categoryNames = categoryStr.split(',').map(c => c.trim()).filter(c => c).slice(0, 4);
        
        // Remove categorias existentes do contato
        db.run('DELETE FROM contact_categories WHERE contact_id = ?', [contactId]);
        
        for (const catName of categoryNames) {
          // Cria categoria se não existir
          let category = getOne('SELECT id FROM categories WHERE company_id = ? AND name = ?', [req.companyId, catName]);
          if (!category) {
            db.run('INSERT INTO categories (company_id, name) VALUES (?, ?)', [req.companyId, catName]);
            category = getOne('SELECT id FROM categories WHERE company_id = ? AND name = ?', [req.companyId, catName]);
          }
          
          if (category) {
            db.run('INSERT OR IGNORE INTO contact_categories (contact_id, category_id) VALUES (?, ?)', [contactId, category.id]);
          }
        }
      }
      
      imported++;
    }

    saveDatabase();
    fs.unlinkSync(filePath);

    res.json({ 
      success: true, 
      message: `${imported} contatos importados, ${skipped} ignorados`,
      imported,
      skipped
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ success: false, error: error.message });
  }
});

// Deletar contato
app.delete('/api/contacts/:id', authenticateToken, (req, res) => {
  try {
    runQuery('DELETE FROM contacts WHERE id = ? AND company_id = ?', [req.params.id, req.companyId]);
    res.json({ success: true, message: 'Contato removido' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Limpar todos os contatos
app.delete('/api/contacts', authenticateToken, (req, res) => {
  try {
    runQuery('DELETE FROM contacts WHERE company_id = ?', [req.companyId]);
    runQuery('DELETE FROM send_history WHERE company_id = ?', [req.companyId]);
    res.json({ success: true, message: 'Todos os contatos foram removidos' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Resetar status
app.post('/api/contacts/reset-status', authenticateToken, (req, res) => {
  try {
    const { contactIds } = req.body;
    
    if (contactIds && contactIds.length > 0) {
      for (const id of contactIds) {
        runQuery(
          "UPDATE contacts SET status = 'pending', status_message = 'Aguardando envio', updated_at = CURRENT_TIMESTAMP WHERE id = ? AND company_id = ?",
          [id, req.companyId]
        );
      }
    } else {
      runQuery(
        "UPDATE contacts SET status = 'pending', status_message = 'Aguardando envio', updated_at = CURRENT_TIMESTAMP WHERE company_id = ?",
        [req.companyId]
      );
    }
    
    res.json({ success: true, message: 'Status resetado com sucesso' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============ ENVIO DE MENSAGENS ============

app.post('/api/send', authenticateToken, async (req, res) => {
  const { contactId, number, text, delay } = req.body;

  // Busca token da empresa
  const company = getOne('SELECT api_token, api_endpoint FROM companies WHERE id = ?', [req.companyId]);
  
  if (!company || !company.api_token) {
    return res.status(400).json({ success: false, error: 'Token da API não configurado. Configure em seu perfil.' });
  }

  if (!number || !text) {
    return res.status(400).json({ success: false, error: 'Número e texto são obrigatórios' });
  }

  const apiUrl = company.api_endpoint || 'https://meuzapweb.uazapi.com/send/text';

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'token': company.api_token
      },
      body: JSON.stringify({ 
        number, 
        text,
        delay: delay || 10000
      })
    });

    const data = await response.json();

    if (contactId) {
      const status = response.ok ? 'sent' : 'failed';
      const statusMessage = response.ok ? 'Mensagem Enviada' : (data.message || data.error || 'Falha no envio');
      
      runQuery(
        "UPDATE contacts SET status = ?, status_message = ?, last_sent_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND company_id = ?",
        [status, statusMessage, contactId, req.companyId]
      );

      runQuery(
        "INSERT INTO send_history (company_id, contact_id, message, status, error_message) VALUES (?, ?, ?, ?, ?)",
        [req.companyId, contactId, text, status, response.ok ? null : statusMessage]
      );
    }

    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        error: data.message || data.error || `Erro HTTP ${response.status}`,
        data
      });
    }

    res.json({ success: true, data });

  } catch (error) {
    if (contactId) {
      runQuery(
        "UPDATE contacts SET status = 'failed', status_message = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND company_id = ?",
        [error.message, contactId, req.companyId]
      );

      runQuery(
        "INSERT INTO send_history (company_id, contact_id, message, status, error_message) VALUES (?, ?, ?, 'failed', ?)",
        [req.companyId, contactId, text, error.message]
      );
    }

    res.status(500).json({ success: false, error: error.message });
  }
});

// ============ CAMPANHAS ============

// Criar campanha
app.post('/api/campaigns', authenticateToken, (req, res) => {
  const { name, message, contactIds } = req.body;

  try {
    runQuery(
      'INSERT INTO campaigns (company_id, name, message, total_contacts) VALUES (?, ?, ?, ?)',
      [req.companyId, name || `Campanha ${new Date().toLocaleDateString('pt-BR')}`, message, contactIds?.length || 0]
    );

    const campaignId = getLastInsertId();
    res.json({ success: true, campaignId });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Atualizar campanha
app.put('/api/campaigns/:id', authenticateToken, (req, res) => {
  const { status, sent_count, failed_count } = req.body;

  try {
    const updates = [];
    const params = [];

    if (status) {
      updates.push('status = ?');
      params.push(status);
      if (status === 'running') {
        updates.push('started_at = CURRENT_TIMESTAMP');
      } else if (status === 'finished' || status === 'cancelled') {
        updates.push('finished_at = CURRENT_TIMESTAMP');
      }
    }
    if (sent_count !== undefined) {
      updates.push('sent_count = ?');
      params.push(sent_count);
    }
    if (failed_count !== undefined) {
      updates.push('failed_count = ?');
      params.push(failed_count);
    }

    if (updates.length > 0) {
      params.push(req.params.id, req.companyId);
      runQuery(`UPDATE campaigns SET ${updates.join(', ')} WHERE id = ? AND company_id = ?`, params);
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Listar campanhas
app.get('/api/campaigns', authenticateToken, (req, res) => {
  try {
    const campaigns = getAll('SELECT * FROM campaigns WHERE company_id = ? ORDER BY created_at DESC LIMIT 50', [req.companyId]);
    res.json({ success: true, campaigns });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============ CATEGORIAS ============

// Listar categorias
app.get('/api/categories', authenticateToken, (req, res) => {
  try {
    const categories = getAll('SELECT * FROM categories WHERE company_id = ? ORDER BY name', [req.companyId]);
    res.json({ success: true, categories });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Criar categoria
app.post('/api/categories', authenticateToken, (req, res) => {
  const { name, color } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ success: false, error: 'Nome é obrigatório' });
  }

  try {
    const existing = getOne('SELECT id FROM categories WHERE company_id = ? AND name = ?', [req.companyId, name.trim()]);
    if (existing) {
      return res.status(400).json({ success: false, error: 'Categoria já existe' });
    }

    db.run('INSERT INTO categories (company_id, name, color) VALUES (?, ?, ?)', 
      [req.companyId, name.trim(), color || '#6B7280']);
    saveDatabase();

    const category = getOne('SELECT * FROM categories WHERE company_id = ? AND name = ?', [req.companyId, name.trim()]);
    res.json({ success: true, category });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Atualizar categoria
app.put('/api/categories/:id', authenticateToken, (req, res) => {
  const { name, color } = req.body;

  try {
    db.run('UPDATE categories SET name = ?, color = ? WHERE id = ? AND company_id = ?',
      [name.trim(), color, req.params.id, req.companyId]);
    saveDatabase();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Excluir categoria
app.delete('/api/categories/:id', authenticateToken, (req, res) => {
  try {
    db.run('DELETE FROM contact_categories WHERE category_id = ?', [req.params.id]);
    db.run('DELETE FROM categories WHERE id = ? AND company_id = ?', [req.params.id, req.companyId]);
    saveDatabase();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============ TEMPLATES ============

// Listar templates
app.get('/api/templates', authenticateToken, (req, res) => {
  try {
    const templates = getAll('SELECT * FROM templates WHERE company_id = ? ORDER BY name', [req.companyId]);
    res.json({ success: true, templates });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Criar template
app.post('/api/templates', authenticateToken, (req, res) => {
  const { name, message } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ success: false, error: 'Nome é obrigatório' });
  }
  if (!message || !message.trim()) {
    return res.status(400).json({ success: false, error: 'Mensagem é obrigatória' });
  }

  try {
    db.run('INSERT INTO templates (company_id, name, message) VALUES (?, ?, ?)',
      [req.companyId, name.trim(), message.trim()]);
    saveDatabase();

    const template = getOne('SELECT * FROM templates WHERE company_id = ? ORDER BY id DESC LIMIT 1', [req.companyId]);
    res.json({ success: true, template });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Atualizar template
app.put('/api/templates/:id', authenticateToken, (req, res) => {
  const { name, message } = req.body;

  try {
    db.run('UPDATE templates SET name = ?, message = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND company_id = ?',
      [name.trim(), message.trim(), req.params.id, req.companyId]);
    saveDatabase();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Excluir template
app.delete('/api/templates/:id', authenticateToken, (req, res) => {
  try {
    db.run('DELETE FROM templates WHERE id = ? AND company_id = ?', [req.params.id, req.companyId]);
    saveDatabase();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============ CATEGORIAS DE CONTATOS ============

// Adicionar categorias a um contato
app.post('/api/contacts/:id/categories', authenticateToken, (req, res) => {
  const { categoryIds } = req.body;
  const contactId = req.params.id;

  try {
    // Remove categorias existentes
    db.run('DELETE FROM contact_categories WHERE contact_id = ?', [contactId]);
    
    // Adiciona novas (máximo 4)
    const idsToAdd = (categoryIds || []).slice(0, 4);
    for (const catId of idsToAdd) {
      db.run('INSERT OR IGNORE INTO contact_categories (contact_id, category_id) VALUES (?, ?)', [contactId, catId]);
    }
    saveDatabase();

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Obter categorias de um contato
app.get('/api/contacts/:id/categories', authenticateToken, (req, res) => {
  try {
    const categories = getAll(`
      SELECT c.* FROM categories c
      INNER JOIN contact_categories cc ON c.id = cc.category_id
      WHERE cc.contact_id = ?
    `, [req.params.id]);
    res.json({ success: true, categories });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============ HISTÓRICO ============

app.get('/api/history', authenticateToken, (req, res) => {
  try {
    const history = getAll(`
      SELECT h.*, c.name, c.phone 
      FROM send_history h
      LEFT JOIN contacts c ON h.contact_id = c.id
      WHERE h.company_id = ?
      ORDER BY h.sent_at DESC
      LIMIT 500
    `, [req.companyId]);
    res.json({ success: true, history });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============ CONFIGURAÇÕES ============

app.post('/api/settings', authenticateToken, (req, res) => {
  const { key, value } = req.body;
  
  try {
    const existing = getOne('SELECT id FROM settings WHERE key = ? AND company_id = ?', [key, req.companyId]);
    
    if (existing) {
      runQuery('UPDATE settings SET value = ? WHERE key = ? AND company_id = ?', [value, key, req.companyId]);
    } else {
      runQuery('INSERT INTO settings (company_id, key, value) VALUES (?, ?, ?)', [req.companyId, key, value]);
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/settings', authenticateToken, (req, res) => {
  try {
    const settings = getAll('SELECT * FROM settings WHERE company_id = ?', [req.companyId]);
    const settingsObj = {};
    settings.forEach(s => settingsObj[s.key] = s.value);
    res.json({ success: true, settings: settingsObj });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============ ESTATÍSTICAS ============

app.get('/api/stats', authenticateToken, (req, res) => {
  try {
    const total = getOne('SELECT COUNT(*) as count FROM contacts WHERE company_id = ?', [req.companyId])?.count || 0;
    const sent = getOne("SELECT COUNT(*) as count FROM contacts WHERE status = 'sent' AND company_id = ?", [req.companyId])?.count || 0;
    const failed = getOne("SELECT COUNT(*) as count FROM contacts WHERE status = 'failed' AND company_id = ?", [req.companyId])?.count || 0;
    const pending = getOne("SELECT COUNT(*) as count FROM contacts WHERE status = 'pending' AND company_id = ?", [req.companyId])?.count || 0;
    
    // Stats do dashboard
    const totalSentAllTime = getOne("SELECT COUNT(*) as count FROM send_history WHERE company_id = ? AND status = 'sent'", [req.companyId])?.count || 0;
    const totalFailedAllTime = getOne("SELECT COUNT(*) as count FROM send_history WHERE company_id = ? AND status = 'failed'", [req.companyId])?.count || 0;
    const totalCampaigns = getOne("SELECT COUNT(*) as count FROM campaigns WHERE company_id = ?", [req.companyId])?.count || 0;
    
    // Envios dos últimos 7 dias
    const last7Days = getAll(`
      SELECT DATE(sent_at) as date, 
             SUM(CASE WHEN status = 'sent' THEN 1 ELSE 0 END) as sent,
             SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed
      FROM send_history 
      WHERE company_id = ? AND sent_at >= DATE('now', '-7 days')
      GROUP BY DATE(sent_at)
      ORDER BY date ASC
    `, [req.companyId]);
    
    res.json({ 
      success: true, 
      stats: { 
        total, sent, failed, pending,
        totalSentAllTime,
        totalFailedAllTime,
        totalCampaigns,
        last7Days
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Em produção, redireciona todas as rotas para o React
if (process.env.NODE_ENV === 'production') {
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/dist/index.html'));
  });
}

// Inicia o servidor
initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   🚀 WhatsApp Disparo SaaS v2.0                      ║
║                                                       ║
║   Local:      http://localhost:${PORT}                  ║
║   Ambiente:   ${process.env.NODE_ENV || 'development'}                       ║
║   Banco:      whatsapp_disparo.db                     ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
    `);
  });
}).catch(err => {
  console.error('Erro ao inicializar banco de dados:', err);
  process.exit(1);
});
