# Saúde+ — Front-end

![Angular](https://img.shields.io/badge/Angular-17.3-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6?logo=typescript&logoColor=white)
![RxJS](https://img.shields.io/badge/RxJS-7.8-B7178C?logo=reactivex&logoColor=white)

> **Status:** projeto de TCC em desenvolvimento ativo. Este repositório é a interface; a API fica no [appSaudeBack](https://github.com/joaopedrofuhr45-cmd/appSaudeBack).

## Sumário

- [Funcionalidades](#funcionalidades)
- [Stack](#stack)
- [Arquitetura](#arquitetura)
- [Segurança e CSRF](#segurança-e-csrf)
- [Como rodar](#como-rodar)
- [Build de produção](#build-de-produção)
- [Testes](#testes)
- [Repositórios relacionados](#repositórios-relacionados)

Interface web do **Saúde+** (App Saúde), plataforma de agendamento e gestão de consultas que conecta **pacientes**, **médicos** e **atendentes** em uma única aplicação, com áreas próprias para cada perfil.

Este repositório contém o front-end em Angular. A API que ele consome está no repositório [appSaudeBack](https://github.com/joaopedrofuhr45-cmd/appSaudeBack).

## Funcionalidades

### Paciente
- Cadastro e login
- Agendamento de consultas
- Acompanhamento e histórico de consultas
- Perfil do paciente

### Médico
- Agenda de consultas
- Registro do atendimento e prontuário
- Acompanhamento dos pacientes atendidos

### Atendente (recepção)
- Painel da recepção com a agenda do dia
- Novo agendamento para pacientes
- Gestão das consultas da clínica

### Experiência
- Layout responsivo, com versões desktop e mobile
- Temas claro e escuro
- Navegação separada por perfil de acesso

## Stack

- **Angular 17.3** + TypeScript 5.4
- **RxJS 7.8** para o fluxo assíncrono das chamadas à API
- Estilização com o CSS dos próprios componentes, sem biblioteca de UI externa
- Comunicação com a API REST via HTTP, com credenciais (cookie `HttpOnly` com JWT, `withCredentials`)
- Build de produção configurado para deploy estático (`netlify.toml` e `vercel.json` no repositório)

## Telas

- **Públicas:** página inicial da plataforma, login e cadastro
- **Paciente:** painel, agendamento de consulta, detalhes da consulta e histórico
- **Médico:** agenda do dia e registro do atendimento (prontuário)
- **Atendente:** painel da recepção e novo agendamento
- **Conta:** perfil, foto e configurações de segurança

Todas as telas têm versão desktop e mobile, em tema claro e escuro.

## Arquitetura

```
Navegador (Angular)
   │  requisições HTTP com cookie HttpOnly (JWT)
   ▼
appSaudeBack — API REST (Spring Boot)
   │
   ▼
PostgreSQL (produção)
```

O front-end não guarda o token de autenticação no navegador: a sessão viaja em cookie `HttpOnly` emitido pela API, e cada perfil (`USUARIO`, `MEDICO` e `ATENDENTE`) acessa apenas as suas áreas.

## Segurança e CSRF

A sessão usa o JWT em cookie `HttpOnly` emitido pela API — o token nunca fica acessível ao JavaScript. Como a autenticação viaja em cookie, toda requisição que altera dados (`POST`, `PUT`, `PATCH`, `DELETE`) precisa do token CSRF:

1. O front chama `GET /auth/csrf` com `withCredentials` e recebe `{ "headerName": "X-XSRF-TOKEN", "token": "..." }`.
2. Nas requisições seguintes, o token vai no header `X-XSRF-TOKEN`.
3. Sem o header (ou com valor divergente), a API responde `403`.

As rotas de cada perfil são protegidas por guards: paciente, médico e atendente só enxergam as próprias áreas, e a API reforça as mesmas regras no servidor.

## Como rodar

Pré-requisitos: Node.js e npm instalados, e o [appSaudeBack](https://github.com/joaopedrofuhr45-cmd/appSaudeBack) rodando localmente.

```bash
# 1. Suba o back-end (no repositório appSaudeBack)
./mvnw spring-boot:run

# 2. Neste repositório, instale e rode o front
npm install
npm start
```

A aplicação sobe em `http://localhost:4200/` e recarrega automaticamente a cada alteração nos arquivos.

## Build de produção

Antes do build, ajuste `apiUrl` em `src/environment/environment.prod.ts` para a URL pública do back-end, incluindo `/auth` (por exemplo, `https://api.example.com/auth`). Em desenvolvimento, a aplicação usa `localhost`.

```bash
ng build --configuration production
```

Os artefatos são gerados na pasta `dist/`, prontos para deploy.

## Testes

```bash
ng test
```

## Repositórios relacionados

- **Back-end:** [appSaudeBack](https://github.com/joaopedrofuhr45-cmd/appSaudeBack) — API REST em Java 17 + Spring Boot, com Spring Security/JWT, Spring Data JPA, Flyway e PostgreSQL
- **Front-end:** este repositório

## Autor

João Pedro Fuhr — projeto desenvolvido como TCC.
