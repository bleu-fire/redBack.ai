# redBack.ai

A mobile application for spider species identification and biodiversity records.

## Features

- Identify spider species from images.
- Review candidate species and confidence scores.
- Read species information and venom severity.
- Save sightings and view identification history.
- Browse educational topics.

## Technology

- Mobile: React Native, Expo, TypeScript.
- API: Node.js, Express, TypeScript.
- Database: MongoDB and Mongoose.
- Vector search: Pinecone.

## Setup

### Requirements

- Node.js 20 or later
- npm
- Docker

### Start the database

```bash
docker compose up -d
```

### Start the API

```bash
cd backend
npm install
npm run dev
```

### Start the mobile app

```bash
cd mobile
npm install
npx expo start
```

## Medical Disclaimer

For educational use only. Do not handle wild spiders. Seek emergency care after a bite or severe symptoms.

## Documentation

- [Architecture](docs/02-ARCHITECTURE.md)
- [API specifications](docs/03-API-SPECS.md)
- [AI pipeline](docs/05-AI-VISION-PIPELINE.md)
- [Documentation index](docs/README.md)
- [Project information](llms.txt)

## License

MIT. See [LICENSE](LICENSE).
