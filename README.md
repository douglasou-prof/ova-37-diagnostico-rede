# Detetive da Rede — Cabo, IP ou DNS?

**OVA 37 — Redes de Computadores**  
Cursos de Informática — Instituto Federal do Paraná (IFPR)

[![Publicado na Vercel](https://img.shields.io/badge/Vercel-vers%C3%A3o%20publicada-000000?logo=vercel)](https://ova-37-diagnostico-rede.vercel.app)
[![Licença MIT](https://img.shields.io/badge/c%C3%B3digo-MIT-blue)](LICENSE)
[![Conteúdo CC BY-NC-SA 4.0](https://img.shields.io/badge/conte%C3%BAdo-CC%20BY--NC--SA%204.0-green)](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br)

## Resumo

Cenários de falha de conectividade em que o estudante executa testes em ordem (verificar cabo e LEDs, ipconfig, ping no gateway, ping em 8.8.8.8 e nslookup) e usa os resultados para localizar a camada com problema.

O objeto é uma micro-aplicação web 100% client-side: toda a lógica roda no navegador, sem
backend, banco de dados ou APIs pagas. Basta abrir a URL publicada para usar em laboratório
ou no celular.

- **Versão publicada:** https://ova-37-diagnostico-rede.vercel.app
- **Repositório:** https://github.com/douglasou-prof/ova-37-diagnostico-rede
- **Público-alvo:** Estudantes dos cursos de informática
- **Dificuldade sugerida:** Avançada
- **Tempo estimado de atividade:** 20 a 35 minutos

## Objetivos de aprendizagem

- Aplicar um roteiro de diagnóstico de conectividade.
- Interpretar saídas de ipconfig, ping e nslookup.
- Diferenciar falhas de enlace, de endereçamento e de resolução de nomes.
- Justificar o diagnóstico com base nos testes executados.

## Disciplina e conteúdos abordados

- **Disciplina principal:** Redes de Computadores
- **Disciplinas vinculadas:** Redes de Computadores · Sistemas Operacionais
- **Conteúdos:** Diagnóstico de redes, ipconfig, gateway padrão, ping, DNS, nslookup, camadas de rede.

## Como usar em sala de aula

### Para o professor

Execute os comandos em um computador da escola e compare com o simulador. Peça que os alunos expliquem qual teste descartaria cada hipótese antes de abrir o próximo.

Sugestão de mediação: apresente o problema sem revelar a solução, registre no quadro as
estratégias propostas pela turma e use o feedback da ferramenta como evidência da
aprendizagem. A interface é responsiva e funciona em computadores do laboratório e em
smartphones, sem instalação.

### Para o aluno

Leia o relato do usuário, execute os testes na ordem que fizer sentido e escolha a causa do problema. O sistema mostra o que cada resultado indica.

O botão **Reiniciar desafio** permite recomeçar a qualquer momento, sem perder o acesso à
ferramenta. O link **Sobre o OVA**, no cabeçalho, apresenta os créditos, os objetivos e a
licença.

## Tecnologias utilizadas

- React 19 + TypeScript
- Vite
- Tailwind CSS
- Lucide React (ícones)
- 100% client-side: nenhum dado é enviado a servidores

## Como rodar localmente

Pré-requisito: Node.js 20 ou superior.

```bash
npm install
npm run dev
```

O servidor de desenvolvimento abre em `http://localhost:5173`.

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## Publicação

O projeto é publicado na Vercel e vinculado a este repositório: cada `push` na branch
`main` gera um novo deploy automático.

## Acessibilidade e responsividade

- Textos alternativos e rótulos ARIA nos controles interativos.
- Navegação por teclado nos elementos acionáveis.
- Contraste adequado e respeito à preferência `prefers-reduced-motion`.
- Layout adaptável de 320 px a monitores de laboratório.

## Créditos e autoria

- **Autor:** Douglas Barbosa Sousa — Docente EBTT, Instituto Federal do Paraná (IFPR) — Campus Assis Chateaubriand
- **Ano de publicação:** 2026
- **Categoria:** Produção Didático-Tecnológica / Objeto Virtual de Aprendizagem (OVA)
- **Contexto:** Produção didático-tecnológica individual

## Licença

- **Conteúdo didático:** Creative Commons CC BY-NC-SA 4.0
- **Código-fonte:** MIT (ver arquivo [LICENSE](LICENSE))

Uso educacional livre, com atribuição ao autor e à instituição. É vedado o uso comercial
do conteúdo sem autorização.
