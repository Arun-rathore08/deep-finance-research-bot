# Deep finance research assistant

An early research workspace for exploring AI-assisted financial research, conversation state, source references and report generation. The repository contains a Python agent, a TypeScript/NestJS API, a Next.js web application and Prisma data models.

## Repository structure

| Component | Implementation files |
| --- | --- |
| Research agent | [apps/agent/research.py](apps/agent/research.py), [apps/agent/server.py](apps/agent/server.py) |
| Model and embedding integration | [apps/agent/llm.py](apps/agent/llm.py), [apps/agent/embedding.py](apps/agent/embedding.py) |
| API modules | [apps/api/src/modules](apps/api/src/modules), including authentication, threads, messages, sources, reports and streaming |
| Web interface | [apps/web/src/app](apps/web/src/app), including a thread page |
| Persistence | [apps/api/prisma/schema.prisma](apps/api/prisma/schema.prisma) |
| Container configuration | [docker-compose.yml](docker-compose.yml), [docker/](docker/) |

The Prisma schema declares User, Session, Thread, Message, Source, Report, Memory and AgentCheckpoint models. These describe a persistence design for conversation and research evidence; schema declarations alone do not demonstrate that every operation works.

## Development status

The public tree contains application modules and test source files, but the complete workflow has not been independently executed for this documentation update. In particular, the current root package manifest describes the API while the nested API package.json contains Nest CLI configuration rather than a conventional package manifest. Reconcile workspace manifests, dependency installation, environment configuration and migrations before publishing a verified quickstart. The repository also contains two Prisma schema paths; establish which is authoritative before running migrations.

Do not assume real-time market coverage, validated forecasting, strategy backtesting, reliable financial advice or a production-ready security model. Use synthetic or authorized data and review research outputs against primary sources.

## Engineering case study

The [AI financial research assistant case study](https://arunrathore.netlify.app/projects/deep-finance-research/) explains the workspace structure and data model. This is a development experiment, not an investment recommendation or a verified research service.

