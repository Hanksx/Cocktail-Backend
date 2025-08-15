# 🚂 Deploy Backend no Railway

## ✅ **CONFIGURAÇÃO PARA RAILWAY**

O backend está configurado para deploy automático no Railway com todas as configurações necessárias.

---

## 🚀 **PASSO A PASSO - DEPLOY NO RAILWAY**

### **1. CRIAR CONTA NO RAILWAY**

1. **Acesse**: [railway.app](https://railway.app)
2. **Login**: Com GitHub (recomendado) ou email
3. **Criar projeto**: "New Project"

### **2. CONECTAR REPOSITÓRIO**

1. **Deploy from GitHub repo**: Selecione esta opção
2. **Escolher repositório**: `Hanksx/Cocktail-Manager`
3. **Configurar path**: Definir `backend/` como diretório raiz
4. **Auto-deploy**: Habilitar deploy automático em push

### **3. CONFIGURAÇÕES AUTOMÁTICAS**

O Railway detectará automaticamente:
- ✅ **Node.js** project
- ✅ **package.json** na pasta backend
- ✅ **npm install** + **npm start**
- ✅ **PORT** environment variable

### **4. VARIÁVEIS DE AMBIENTE (Opcional)**

No painel Railway, adicione se necessário:

```env
NODE_ENV=production
CORS_ORIGINS=https://www.pedetech.com.br,https://pedetech.com.br
```

### **5. DOMÍNIO PÚBLICO**

Após deploy, o Railway fornecerá:
- **URL temporária**: `https://cocktail-backend-production-xxxx.up.railway.app`
- **Custom domain**: Pode configurar domínio personalizado

---

## 🔧 **CONFIGURAÇÕES INCLUÍDAS**

### **📄 Arquivos de configuração:**

1. **`railway.json`** - Configuração principal do Railway
2. **`Procfile`** - Comando de start
3. **`package.json`** - Scripts atualizados
4. **`server.js`** - Detecção do ambiente Railway

### **🌐 Recursos habilitados:**

- ✅ **Health check**: `/health`
- ✅ **Auto-restart**: Em caso de falha
- ✅ **Environment detection**: Railway-specific
- ✅ **CORS configurado**: Para www.pedetech.com.br
- ✅ **Socket.io**: WebSocket support

---

## 🔗 **ENDPOINTS APÓS DEPLOY**

Substitua `YOUR-RAILWAY-URL` pela URL fornecida pelo Railway:

**🧪 URLs de teste:**
- **Health check**: `https://YOUR-RAILWAY-URL.up.railway.app/health`
- **API test**: `https://YOUR-RAILWAY-URL.up.railway.app/api/test`

**🍹 APIs do sistema:**
- **Pedidos**: `https://YOUR-RAILWAY-URL.up.railway.app/api/orders`
- **Mesas**: `https://YOUR-RAILWAY-URL.up.railway.app/api/tables`

**🔌 Socket.io:**
- **WebSocket**: `wss://YOUR-RAILWAY-URL.up.railway.app`

---

## ⚙️ **CONFIGURAR FRONTEND PARA USAR RAILWAY**

Após deploy do backend no Railway, atualize a URL no frontend:

### **Arquivo `.env.local`:**
```env
NEXT_PUBLIC_BACKEND_URL=https://YOUR-RAILWAY-URL.up.railway.app
```

### **Ou editar `lib/hooks/useSocket.ts`:**
```javascript
const serverUrl = 'https://YOUR-RAILWAY-URL.up.railway.app'
```

---

## 📊 **MONITORAMENTO NO RAILWAY**

O Railway fornece:

- 📈 **Métricas**: CPU, RAM, Network
- 📋 **Logs**: Em tempo real
- 🔄 **Deploy history**: Histórico de deploys
- ⚡ **Auto-scaling**: Baseado na demanda

---

## 🆘 **TROUBLESHOOTING**

### **Problema: Deploy falha**
- Verificar se `package.json` está na pasta `backend/`
- Confirmar se todas as dependências estão listadas
- Verificar logs no painel Railway

### **Problema: Socket.io não conecta**
- Verificar CORS origins
- Confirmar URL do backend no frontend
- Testar health check primeiro

### **Problema: 404 em /api/***
- Verificar se controladores estão importados
- Confirmar rotas no `server.js`
- Testar endpoint `/api/test` primeiro

---

## 🔄 **AUTO-DEPLOY**

Configurado para deploy automático:

1. **Push para GitHub** → **Railway detecta**
2. **Build automático** → **npm install**
3. **Deploy automático** → **npm start**
4. **Health check** → **Serviço ativo**

---

## 💰 **CUSTO RAILWAY**

- **Tier gratuito**: $5/mês de crédito
- **Suficiente para**: Testes e demonstrações
- **Upgrade**: Se necessário para produção

---

## ✅ **RESULTADO FINAL**

Após deploy no Railway:

**🌐 Backend URL**: `https://cocktail-backend-production.up.railway.app`

**🔄 Atualizar frontend para usar**:
```env
NEXT_PUBLIC_BACKEND_URL=https://cocktail-backend-production.up.railway.app
```

**🎉 Sistema completo funcionando**:
- Frontend na Hostinger
- Backend no Railway  
- Socket.io conectado
- APIs funcionais

---

**Data**: 14/08/2025  
**Versão**: 1.0.0  
**Platform**: Railway  
**Desenvolvido por**: Pedetech
