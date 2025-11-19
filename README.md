# ProposalAI - AI-Powered Business Proposal & Quotation Generator

A comprehensive platform that helps freelancers, agencies, and small businesses create professional proposals, quotations, and invoices in minutes. AI personalizes content based on client industry, project type, and winning patterns.

## Features

### Core Modules

- **Smart Proposal Builder** - AI generates complete proposals with executive summaries, problem statements, solutions, scope of work, and pricing
- **Quick Quote Generator** - Create professional quotations in under 2 minutes with automatic calculations
- **Invoice Generator & Tracker** - Generate invoices, track payments, send reminders
- **Client Management** - Manage client database with industry tracking and lifetime value
- **Analytics Dashboard** - Track win rates, revenue, and get AI insights
- **Template Library** - Industry-specific templates for tech, marketing, consulting, and more
- **Contract Generator** - Generate legal contracts from accepted proposals

### Pakistan-Specific Features

- PKR as default currency
- GST calculation (16%)
- NTN/STRN tax ID support
- EasyPaisa/JazzCash payment methods
- Local bank transfer support

## Tech Stack

- **Frontend**: Next.js 14 with App Router, React, TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **AI**: OpenAI GPT-4 for content generation
- **Icons**: Heroicons

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- OpenAI API key

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/ai-proposal-generator.git
cd ai-proposal-generator
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/proposal_generator"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"
OPENAI_API_KEY="your-openai-api-key"
```

4. Set up the database:
```bash
npx prisma generate
npx prisma db push
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/
│   ├── (auth)/           # Authentication pages
│   ├── (dashboard)/      # Dashboard pages
│   │   ├── analytics/
│   │   ├── clients/
│   │   ├── contracts/
│   │   ├── dashboard/
│   │   ├── invoices/
│   │   ├── proposals/
│   │   ├── quotes/
│   │   ├── settings/
│   │   └── templates/
│   ├── api/              # API routes
│   └── page.tsx          # Landing page
├── components/
│   ├── dashboard/        # Dashboard components
│   └── proposals/        # Proposal components
├── lib/
│   ├── auth.ts           # NextAuth configuration
│   └── prisma.ts         # Prisma client
└── types/                # TypeScript types
```

## API Endpoints

### Proposals
- `POST /api/proposals/generate` - Generate AI proposal
- `GET /api/proposals/:id` - Get proposal details
- `POST /api/proposals/:id/send` - Send to client

### Quotes
- `GET /api/quotes` - List all quotes
- `POST /api/quotes` - Create new quote

### Invoices
- `GET /api/invoices` - List all invoices
- `POST /api/invoices` - Create new invoice

### Clients
- `GET /api/clients` - List all clients
- `POST /api/clients` - Create new client

## Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXTAUTH_URL` | Application URL |
| `NEXTAUTH_SECRET` | NextAuth secret key |
| `OPENAI_API_KEY` | OpenAI API key for AI generation |
| `SENDGRID_API_KEY` | SendGrid API key for emails |

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

MIT License - see LICENSE file for details.

## Support

For support, email support@proposalai.com or create an issue on GitHub