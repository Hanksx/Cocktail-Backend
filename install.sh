#!/bin/bash

echo "🍹 ==========================================="
echo "🚀 Cocktail Manager Backend - Instalação"
echo "🍹 ==========================================="

# Verificar se Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado!"
    echo "📥 Instale o Node.js: https://nodejs.org/"
    exit 1
fi

# Verificar se npm está instalado
if ! command -v npm &> /dev/null; then
    echo "❌ npm não encontrado!"
    echo "📥 Instale o npm junto com Node.js"
    exit 1
fi

echo "✅ Node.js $(node --version) encontrado"
echo "✅ npm $(npm --version) encontrado"

# Verificar se estamos na pasta correta
if [ ! -f "package.json" ]; then
    echo "❌ Arquivo package.json não encontrado!"
    echo "🔄 Certifique-se de estar na pasta backend/"
    exit 1
fi

echo ""
echo "📦 Instalando dependências..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependências instaladas com sucesso!"
else
    echo "❌ Erro ao instalar dependências!"
    exit 1
fi

echo ""
echo "🔧 Criando arquivo .env..."
if [ ! -f ".env" ]; then
    cat > .env << EOL
PORT=3002
NODE_ENV=development
EOL
    echo "✅ Arquivo .env criado!"
else
    echo "⚠️ Arquivo .env já existe, não sobrescrevendo"
fi

echo ""
echo "🎯 ==========================================="
echo "✅ Instalação concluída com sucesso!"
echo "🎯 ==========================================="
echo ""
echo "🚀 Para iniciar o servidor:"
echo "   npm run dev    (desenvolvimento)"
echo "   npm start      (produção)"
echo ""
echo "🔗 URLs importantes:"
echo "   http://localhost:3002/health    (health check)"
echo "   http://localhost:3002/api/test  (teste da API)"
echo ""
echo "📖 Consulte o README.md para mais informações"
echo ""

# Verificar se nodemon está instalado globalmente
if ! command -v nodemon &> /dev/null; then
    echo "💡 Dica: Instale nodemon globalmente para desenvolvimento:"
    echo "   npm install -g nodemon"
    echo ""
fi

echo "🎉 Pronto para usar! 🍹"
