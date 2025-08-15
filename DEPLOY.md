# Deploy no Render.com

## Pré-requisitos
- Conta no Render.com
- Repositório Git (GitHub, GitLab ou Bitbucket)
- Código do backend commitado

## Passos para Deploy

### 1. Preparar o Repositório
```bash
# No diretório do backend
git add .
git commit -m "feat: backend para produção com Socket.io"
git push origin main
```

### 2. Deploy Automático (Recomendado)
1. Acesse [render.com](https://render.com)
2. Clique em "New +" → "Blueprint"
3. Conecte seu repositório Git
4. Selecione a pasta `backend/` como diretório raiz
5. O Render detectará automaticamente o `render.yaml`
6. Clique em "Apply"

### 3. Deploy Manual (Alternativo)
1. Acesse [render.com](https://render.com)
2. Clique em "New +" → "Web Service"
3. Conecte seu repositório Git
4. Configure:
   - **Name**: `cocktail-manager-backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm ci`
   - **Start Command**: `npm start`
   - **Branch**: `main`
   - **Root Directory**: `backend`

### 4. Configurar Variáveis de Ambiente
- `NODE_ENV`: `production`
- `CORS_ORIGIN`: URL do seu frontend (ex: `https://seu-app.vercel.app`)

### 5. Testar Deploy
Após o deploy, seu backend estará disponível em:
```
https://cocktail-manager-backend.onrender.com
```

Teste os endpoints:
- Health Check: `GET /health`
- Listar Pedidos: `GET /api/orders`
- Status das Mesas: `GET /api/tables/status`

## URLs Importantes
- **Dashboard**: https://dashboard.render.com
- **Logs**: Disponíveis no dashboard do serviço
- **Metrics**: CPU, memória e tráfego no dashboard

## Configuração de Domínio Personalizado
1. No dashboard do serviço
2. Aba "Settings" → "Custom Domains"
3. Adicione seu domínio
4. Configure DNS conforme instruções

## Monitoramento
- Health checks automáticos em `/health`
- Logs em tempo real no dashboard
- Alertas por email em caso de falhas
- Auto-restart em caso de crash

## Scaling
- **Starter Plan**: 1 instância, 0.5 CPU, 512MB RAM
- **Standard Plan**: Auto-scaling até 10 instâncias
- Configurado para escalar automaticamente baseado no tráfego

## Solução de Problemas

### Build Falha
- Verifique se `package.json` está correto
- Certifique-se que todas as dependências estão listadas
- Verifique logs de build no dashboard

### Aplicação Não Inicia
- Verifique se o comando start está correto
- Confirme que a porta está sendo lida da variável `PORT`
- Verifique logs de runtime no dashboard

### Conectividade
- Teste health check: `curl https://seu-app.onrender.com/health`
- Verifique configurações de CORS
- Confirme se firewall/proxy não está bloqueando
