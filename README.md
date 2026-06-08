# LOGIX - Motor Logístico & API Wrapper

Repositório de integração entre o motor logístico de alta performance (C++) e a camada de apresentação web via API RESTful (Node.js). A arquitetura foi concebida sob os preceitos de Clean Architecture e separação estrita de responsabilidades (SoC).

## 1. Arquitetura do Sistema

O projeto adota uma topologia de microsserviços em três camadas:
1. **Motor Nativo (C++):** Processamento algorítmico (Dijkstra) com gestão direta de memória. Preparado para futura compilação em WebAssembly (Wasm) visando ofuscação de regras de negócio em ambientes críticos.
2. **API Wrapper (Node.js/Express):** Camada de orquestração e sanitização de I/O. Implementa Early Returns e tratamento de erros tipados para garantir resiliência (Error Boundaries).
3. **Apresentação (Web):** Cliente otimizado para Web Vitals, implementando indexação semântica e acessibilidade (ARIA), com design responsivo (Mobile-First).

## 2. Pré-requisitos e Tooling (Stack Profissional)

Para operar este ambiente de missão crítica, a infraestrutura local deve estar alinhada com as seguintes especificações:

* **Runtime:** Node.js `>= 18.0.0`.
* **Toolchain C++:** Compilador compatível (GCC/Clang) para transpilação cruzada (Cross-Compilation) caso opere em ecossistemas Unix-like, substituindo o binário `sistema.exe` fornecido.
* **Ambiente de Desenvolvimento Integrado (IDE):** É imperativa a transição de editores de texto limitados para as **IDEs da JetBrains** (WebStorm para o Wrapper Node/Frontend; CLion para o motor C++). O IntelliSense estrutural e a análise estática profunda destas ferramentas são exigências para manter o padrão de código limpo, testabilidade e baixo acoplamento exigidos no projeto.

## 3. Orquestração Local (Bootstrap)

A alocação dos serviços deve seguir a seguinte ordem de resolução de dependências:

### 3.1. Provisionamento da API (Backend)
Através do WebStorm, utilize o terminal integrado na raiz do diretório `/backend` para resolver a árvore de dependências e invocar o thread pool do Express:

```bash
# Resolução determinística via package-lock.json
npm install

# Instanciação do servidor e binding TCP na porta 3000
npm start
