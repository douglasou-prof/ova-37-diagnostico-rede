export type OvaConfig = {
  numero: number
  slug: string
  titulo: string
  tituloCurto: string
  subtitulo: string
  disciplina: string
  disciplinasVinculadas: string[]
  descricao: string
  objetivos: string[]
  publico: string
  categoria: string
  autor: {
    nome: string
    cargo: string
    instituicao: string
    campus: string
  }
  ano: number
  licencaConteudo: string
  licencaCodigo: string
  repoUrl: string
}

export const ovaConfig: OvaConfig = {
  numero: 37,
  slug: "ova-37-diagnostico-rede",
  titulo: "Detetive da Rede — Cabo, IP ou DNS?",
  tituloCurto: "Detetive da Rede",
  subtitulo: "Escolha os testes na ordem certa e descubra onde está a falha de rede.",
  disciplina: "Redes de Computadores",
  disciplinasVinculadas: ["Redes de Computadores", "Sistemas Operacionais"],
  descricao:
    "Cenários de falha de conectividade em que o estudante executa testes em ordem (verificar cabo e LEDs, ipconfig, ping no gateway, ping em 8.8.8.8 e nslookup) e usa os resultados para localizar a camada com problema.",
  objetivos: [
    "Aplicar um roteiro de diagnóstico de conectividade.",
    "Interpretar saídas de ipconfig, ping e nslookup.",
    "Diferenciar falhas de enlace, de endereçamento e de resolução de nomes.",
    "Justificar o diagnóstico com base nos testes executados.",
  ],
  publico: 'Estudantes dos cursos de informática',
  categoria: 'Produção Didático-Tecnológica / Objeto Virtual de Aprendizagem (OVA)',
  autor: {
    nome: "Douglas Barbosa Sousa",
    cargo: "Docente EBTT",
    instituicao: "Instituto Federal do Paraná (IFPR)",
    campus: "Campus Assis Chateaubriand",
  },
  ano: 2026,
  licencaConteudo: 'Creative Commons CC BY-NC-SA 4.0',
  licencaCodigo: 'MIT',
  repoUrl: "https://github.com/douglasou-prof/ova-37-diagnostico-rede",
}
