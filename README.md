# FinControl - Sistema de Controle Financeiro Pessoal

Sistema desenvolvido com Laravel 12 + React para controle financeiro pessoal, permitindo visualizar e organizar finanças de forma intuitiva.

## 🚀 Tecnologias Utilizadas

- **Backend**: Laravel 12
- **Frontend**: React (com Laravel Breeze)
- **Banco de Dados**: SQLite
- **Gráficos**: Chart.js + React-ChartJS-2
- **Estilização**: Tailwind CSS

## 📋 Funcionalidades

### ✅ Dashboard Interativo
- Gráficos comparando gastos do mês atual com o mês anterior
- Resumo financeiro: total de receitas, despesas e saldo
- Cards informativos com métricas importantes
- Lista de contas em aberto do mês atual

### ✅ Controle de Contas
- Lista completa de contas (pago/em aberto)
- Botão para marcar conta como paga
- Validação: só permite adicionar contas do próximo mês quando todas do mês atual estiverem quitadas
- Cada conta possui: descrição, valor, data de vencimento, status

### ✅ Gestão de Salários
- Campos para registrar salários de diferentes pessoas
- Exibição da soma total como orçamento bruto
- Interface intuitiva para adicionar/editar/excluir salários

### ✅ Projeção Financeira
- Cálculo automático do saldo projetado (receitas - despesas)
- Atualização em tempo real conforme novas despesas são adicionadas
- Indicadores visuais para saldo positivo/negativo

## 🛠️ Instalação e Configuração

### Pré-requisitos
- PHP 8.2+
- Composer
- Node.js 18+
- NPM

### Passos para Instalação

1. **Clone o repositório**
```bash
git clone <repository-url>
cd fincontrol
```

2. **Instalar dependências PHP**
```bash
composer install
```

3. **Instalar dependências Node.js**
```bash
npm install
```

4. **Configurar ambiente**
```bash
cp .env.example .env
php artisan key:generate
```

5. **Executar migrations**
```bash
php artisan migrate
```

6. **Popular com dados de exemplo (opcional)**
```bash
php artisan db:seed --class=FinControlSeeder
```

7. **Compilar assets**
```bash
npm run build
```

8. **Iniciar servidor**
```bash
php artisan serve
```

## 🔑 Credenciais de Exemplo

Após executar o seeder, você pode usar:
- **Email**: user@fincontrol.com
- **Senha**: password

## 📱 Como Usar

### 1. Dashboard
- Acesse `/dashboard` para ver o resumo financeiro
- Visualize gráficos de comparação mensal
- Monitore contas em aberto
- Acompanhe o saldo projetado

### 2. Contas
- Acesse `/contas` para gerenciar suas contas
- Adicione novas contas com descrição, valor e data de vencimento
- Marque contas como pagas diretamente da lista
- Edite ou exclua contas conforme necessário

### 3. Salários
- Acesse `/salarios` para gerenciar rendimentos
- Adicione salários de diferentes pessoas
- Visualize o total de receitas
- Edite valores conforme necessário

## 🎨 Interface

O sistema utiliza Tailwind CSS para uma interface moderna e responsiva:
- Design limpo e intuitivo
- Cards informativos com ícones
- Gráficos interativos
- Navegação simplificada
- Responsivo para mobile e desktop

## 🔧 Estrutura do Projeto

```
app/
├── Http/Controllers/Api/
│   ├── ContaController.php
│   ├── SalarioController.php
│   └── DashboardController.php
├── Models/
│   ├── Conta.php
│   ├── Salario.php
│   └── User.php
resources/js/
├── Components/FinControl/
│   ├── Dashboard.jsx
│   ├── Contas.jsx
│   └── Salarios.jsx
├── Pages/
│   ├── Dashboard.jsx
│   ├── Contas.jsx
│   └── Salarios.jsx
└── Layouts/
    └── AuthenticatedLayout.jsx
```

## 📊 API Endpoints

### Dashboard
- `GET /api/dashboard` - Dados do dashboard
- `GET /api/dashboard/grafico-comparacao` - Dados para gráfico

### Contas
- `GET /api/contas` - Listar todas as contas
- `POST /api/contas` - Criar nova conta
- `GET /api/contas/{id}` - Mostrar conta específica
- `PUT /api/contas/{id}` - Atualizar conta
- `DELETE /api/contas/{id}` - Excluir conta
- `PATCH /api/contas/{id}/marcar-paga` - Marcar como paga
- `GET /api/contas/mes-atual` - Contas do mês atual

### Salários
- `GET /api/salarios` - Listar todos os salários
- `POST /api/salarios` - Criar novo salário
- `GET /api/salarios/{id}` - Mostrar salário específico
- `PUT /api/salarios/{id}` - Atualizar salário
- `DELETE /api/salarios/{id}` - Excluir salário
- `GET /api/salarios/total` - Total dos salários

## 🚀 Desenvolvimento

Para desenvolvimento com hot reload:

```bash
npm run dev
php artisan serve
```

## 📝 Licença

Este projeto está sob a licença MIT.

## 🤝 Contribuição

Contribuições são bem-vindas! Sinta-se à vontade para abrir issues ou pull requests.

---

**FinControl** - Controle suas finanças de forma simples e eficiente! 💰# fincontrol
