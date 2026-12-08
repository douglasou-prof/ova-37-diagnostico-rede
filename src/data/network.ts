export type CauseId = 'cabo' | 'ip' | 'gateway' | 'dns'
export type LayerId = 'fisica' | 'rede' | 'aplicacao'
export type TestId = 'cabo' | 'ipconfig' | 'gateway' | 'internet' | 'dns' | 'renew'
export type ProofId = Exclude<TestId, 'renew'>
export type Tone = 'ok' | 'bad' | 'warn' | 'muted' | 'head'

export type LogLine = { text: string; tone?: Tone }
export type LogBlock = { id: number; command: string; lines: LogLine[] }

export type Test = {
  id: TestId
  comando: string
  label: string
  layer: LayerId
  descricao: string
  correcao?: boolean
}

export const TESTS: Test[] = [
  {
    id: 'cabo',
    comando: 'verificar cabo e LEDs',
    label: 'Verificar cabo/LEDs',
    layer: 'fisica',
    descricao: 'Link físico, conector e LEDs da placa e do switch',
  },
  {
    id: 'ipconfig',
    comando: 'ipconfig',
    label: 'ipconfig',
    layer: 'rede',
    descricao: 'Mostra IP, máscara, gateway e DNS do computador',
  },
  {
    id: 'gateway',
    comando: 'ping 192.168.0.1',
    label: 'Ping no gateway',
    layer: 'rede',
    descricao: 'Testa se o PC alcança o roteador da rede local',
  },
  {
    id: 'internet',
    comando: 'ping 8.8.8.8',
    label: 'Ping 8.8.8.8',
    layer: 'rede',
    descricao: 'Testa a saída para a internet sem depender do DNS',
  },
  {
    id: 'dns',
    comando: 'nslookup www.ifpr.edu.br',
    label: 'nslookup',
    layer: 'aplicacao',
    descricao: 'Testa a tradução de nome para IP (servidor DNS)',
  },
  {
    id: 'renew',
    comando: 'ipconfig /release + /renew',
    label: 'Renovar IP',
    layer: 'rede',
    descricao: 'Pede um endereço novo ao servidor DHCP (correção)',
    correcao: true,
  },
]

export const DIAG_IDS: ProofId[] = ['cabo', 'ipconfig', 'gateway', 'internet', 'dns']

export const TEST_BY_ID: Record<TestId, Test> = TESTS.reduce(
  (acc, test) => ({ ...acc, [test.id]: test }),
  {} as Record<TestId, Test>,
)

export const CAUSES: { id: CauseId; nome: string; resumo: string; layer: LayerId }[] = [
  { id: 'cabo', nome: 'Cabo / porta com defeito', resumo: 'Falha física: sem enlace, LEDs apagados', layer: 'fisica' },
  { id: 'ip', nome: 'IP inválido (APIPA 169.254.x.x)', resumo: 'O DHCP não entregou um endereço válido', layer: 'rede' },
  { id: 'gateway', nome: 'Gateway errado', resumo: 'O PC não sabe a rota de saída da rede', layer: 'rede' },
  { id: 'dns', nome: 'DNS falhando', resumo: 'Nomes não resolvem, mas IPs respondem', layer: 'aplicacao' },
]

export const CAUSE_BY_ID: Record<CauseId, (typeof CAUSES)[number]> = CAUSES.reduce(
  (acc, cause) => ({ ...acc, [cause.id]: cause }),
  {} as Record<CauseId, (typeof CAUSES)[number]>,
)

export const LAYERS: { id: LayerId; nome: string; papel: string; testes: TestId[] }[] = [
  {
    id: 'fisica',
    nome: 'Física',
    papel: 'Cabo, conectores, portas do switch e LEDs',
    testes: ['cabo'],
  },
  {
    id: 'rede',
    nome: 'Rede',
    papel: 'Endereço IP, máscara, gateway e roteamento',
    testes: ['ipconfig', 'gateway', 'internet', 'renew'],
  },
  {
    id: 'aplicacao',
    nome: 'Aplicação',
    papel: 'Resolução de nomes (DNS) e serviços',
    testes: ['dns'],
  },
]

export type Scenario = {
  id: string
  titulo: string
  relato: string
  contexto: string
  cause: CauseId
  layer: LayerId
  proof: ProofId
  needed: TestId[]
  explicacao: string
  correcao: string
  outputs: Record<TestId, LogLine[]>
}

export const SCENARIOS: Scenario[] = [
  {
    id: 's1',
    titulo: 'Nenhum site abre',
    relato: 'Não abre nenhum site, nem o Google. O cabo está plugado, juro!',
    contexto: 'PC-LAB-07 · Windows 11 · sala 3, porta 3 do switch',
    cause: 'cabo',
    layer: 'fisica',
    proof: 'cabo',
    needed: ['cabo'],
    explicacao:
      'LED apagado dos dois lados e "mídia desconectada" no ipconfig provam falha de camada física: o PC não tem enlace. Sem enlace, não existe IP, gateway nem DNS — por isso todos os testes seguintes falham em cascata.',
    correcao:
      'Trocar o cabo (trava do conector quebrada) ou mudar de porta no switch e conferir se o LED de link acende. Só depois vale rodar os testes de IP.',
    outputs: {
      cabo: [
        { text: '> inspeção da porta Fa0/3 no switch SW-A', tone: 'muted' },
        { text: '  LED de link do switch ....... APAGADO', tone: 'bad' },
        { text: '  LED de atividade ............ APAGADO', tone: 'bad' },
        { text: '  LED da placa de rede do PC .. APAGADO', tone: 'bad' },
        { text: '  Conector RJ-45 .............. trava quebrada, plugue solto', tone: 'warn' },
        { text: 'RESULTADO: sem enlace físico (camada física).', tone: 'head' },
      ],
      ipconfig: [
        { text: 'Configuração de IP do Windows', tone: 'head' },
        { text: '' },
        { text: 'Adaptador Ethernet:', tone: 'muted' },
        { text: '   Descrição . . . . . . . : Realtek PCIe GbE Family Controller' },
        { text: '   Endereço Físico . . . . : 3C-7C-3F-0A-91-D2' },
        { text: '   Estado da mídia . . . . : mídia desconectada', tone: 'bad' },
        { text: '   Endereço IPv4 . . . . . : (nenhum)' },
        { text: '   Gateway padrão  . . . . : (nenhum)' },
        { text: 'RESULTADO: a placa não enxerga o cabo; nenhum IP foi atribuído.', tone: 'head' },
      ],
      gateway: [
        { text: 'Disparando 192.168.0.1 com 32 bytes de dados:' },
        { text: 'Falha geral.', tone: 'bad' },
        { text: 'Falha geral.', tone: 'bad' },
        { text: 'Falha geral.', tone: 'bad' },
        { text: 'Falha geral.', tone: 'bad' },
        { text: 'Estatísticas: enviados = 4, recebidos = 0, perdidos = 4 (100%)', tone: 'warn' },
        { text: 'RESULTADO: o pacote nem sai da placa — não há link.', tone: 'head' },
      ],
      internet: [
        { text: 'Disparando 8.8.8.8 com 32 bytes de dados:' },
        { text: 'Falha geral.', tone: 'bad' },
        { text: 'Falha geral.', tone: 'bad' },
        { text: 'Estatísticas: enviados = 4, recebidos = 0, perdidos = 4 (100%)', tone: 'warn' },
        { text: 'RESULTADO: interface desconectada. O problema não é a internet.', tone: 'head' },
      ],
      dns: [
        { text: 'Servidor:  Desconhecido', tone: 'bad' },
        { text: 'Address:  ???' },
        { text: '*** Tempo limite esgotado. Não foi possível resolver www.ifpr.edu.br.', tone: 'bad' },
        { text: 'RESULTADO: sem rede, o DNS nem chega a ser consultado.', tone: 'head' },
      ],
      renew: [
        { text: 'Liberando o endereço IP atual...' },
        { text: 'A operação falhou. O adaptador Ethernet não tem conectividade.', tone: 'bad' },
        { text: 'Renovando...' },
        { text: 'Não foi possível entrar em contato com o servidor DHCP.', tone: 'bad' },
        { text: 'RESULTADO: renovar IP sem link físico não resolve nada.', tone: 'head' },
      ],
    },
  },
  {
    id: 's2',
    titulo: '“Sem acesso à internet”',
    relato: 'Aparece "Sem acesso à internet" na bandeja do Windows, mas o cabo está conectado.',
    contexto: 'PC-LAB-12 · Windows 11 · tomada de rede da parede, sala 3',
    cause: 'ip',
    layer: 'rede',
    proof: 'ipconfig',
    needed: ['cabo', 'ipconfig'],
    explicacao:
      'O endereço 169.254.87.14 é um APIPA: o Windows se autoconfigurou porque o DHCP não respondeu. Sem IP válido não há gateway padrão nem servidor DNS, então gateway, internet e nomes falham juntos. O link físico estava bom — o defeito está no endereçamento (camada de rede).',
    correcao:
      'Verificar o servidor DHCP (pool esgotado ou serviço parado) e rodar ipconfig /release + ipconfig /renew para receber um IP válido, como 192.168.0.42.',
    outputs: {
      cabo: [
        { text: '> inspeção da tomada de rede e da placa', tone: 'muted' },
        { text: '  LED de link do switch ....... VERDE', tone: 'ok' },
        { text: '  LED da placa de rede ........ VERDE' },
        { text: '  Velocidade negociada ........ 1000 Mbps, full duplex', tone: 'ok' },
        { text: 'RESULTADO: o link físico está OK.', tone: 'head' },
      ],
      ipconfig: [
        { text: 'Configuração de IP do Windows', tone: 'head' },
        { text: '' },
        { text: 'Adaptador Ethernet:', tone: 'muted' },
        { text: '   Descrição . . . . . . . : Realtek PCIe GbE Family Controller' },
        { text: '   Endereço Físico . . . . : 3C-7C-3F-0A-91-D2' },
        { text: '   DHCP habilitado . . . . : Sim' },
        { text: '   Endereço IPv4 . . . . . : 169.254.87.14  <-- APIPA', tone: 'bad' },
        { text: '   Máscara de sub-rede . . : 255.255.0.0' },
        { text: '   Gateway padrão  . . . . : (vazio)', tone: 'bad' },
        { text: '   Servidor DNS  . . . . . : (vazio)', tone: 'bad' },
        { text: 'RESULTADO: APIPA (169.254.x.x) = o DHCP não respondeu.', tone: 'head' },
      ],
      gateway: [
        { text: 'Disparando 192.168.0.1 com 32 bytes de dados:' },
        { text: 'Esgotado o tempo limite do pedido.', tone: 'bad' },
        { text: 'Esgotado o tempo limite do pedido.', tone: 'bad' },
        { text: 'Estatísticas: enviados = 4, recebidos = 0, perdidos = 4 (100%)', tone: 'warn' },
        { text: 'RESULTADO: sem gateway configurado não há rota para o roteador.', tone: 'head' },
      ],
      internet: [
        { text: 'Disparando 8.8.8.8 com 32 bytes de dados:' },
        { text: 'Host de destino inacessível.', tone: 'bad' },
        { text: 'Host de destino inacessível.', tone: 'bad' },
        { text: 'Estatísticas: enviados = 4, recebidos = 0, perdidos = 4 (100%)', tone: 'warn' },
        { text: 'RESULTADO: problema de rede/endereçamento, não do site.', tone: 'head' },
      ],
      dns: [
        { text: 'Servidor:  UnKnown' },
        { text: 'Address:  (nenhum servidor DNS configurado)', tone: 'bad' },
        { text: '*** Não foi possível encontrar o servidor de nomes.', tone: 'bad' },
        { text: '*** Tempo esgotado para www.ifpr.edu.br.', tone: 'bad' },
        { text: 'RESULTADO: sem IP e sem DNS, nomes não resolvem.', tone: 'head' },
      ],
      renew: [
        { text: 'Liberando o endereço IP atual (169.254.87.14)...' },
        { text: 'Renovando...' },
        { text: 'DHCP DISCOVER -> DHCP OFFER 192.168.0.42', tone: 'muted' },
        { text: 'DHCP REQUEST -> DHCP ACK', tone: 'muted' },
        { text: '   Endereço IPv4 . . . . . : 192.168.0.42' },
        { text: '   Gateway padrão  . . . . : 192.168.0.1' },
        { text: '   Servidor DNS  . . . . . : 192.168.0.1' },
        { text: 'RESULTADO: com IP válido a rede volta. A falha era o DHCP/APIPA.', tone: 'ok' },
      ],
    },
  },
  {
    id: 's3',
    titulo: 'O colega ao lado funciona',
    relato: 'No meu computador nada abre, mas o do colega ao lado, na mesma tomada, funciona.',
    contexto: 'PC-LAB-04 · Windows 11 · mesma VLAN do PC-LAB-05',
    cause: 'gateway',
    layer: 'rede',
    proof: 'ipconfig',
    needed: ['cabo', 'ipconfig', 'gateway'],
    explicacao:
      'O IP 192.168.0.77/24 e o DNS estão corretos, mas o gateway 192.168.1.1 está fora da sub-rede 192.168.0.0/24: o PC não tem por onde sair da rede local. Ele fala com os vizinhos, não com a internet. O colega funciona porque o gateway dele está certo — é falha de camada de rede.',
    correcao:
      'Corrigir a opção 3 (gateway) na configuração manual ou no escopo do DHCP para 192.168.0.1 e renovar o endereço. O cabo e a placa estão bons.',
    outputs: {
      cabo: [
        { text: '> inspeção da tomada e da placa', tone: 'muted' },
        { text: '  LED de link do switch ....... VERDE', tone: 'ok' },
        { text: '  LED da placa de rede ........ VERDE' },
        { text: 'RESULTADO: o link físico está OK.', tone: 'head' },
      ],
      ipconfig: [
        { text: 'Configuração de IP do Windows', tone: 'head' },
        { text: '' },
        { text: 'Adaptador Ethernet:', tone: 'muted' },
        { text: '   Endereço Físico . . . . : 3C-7C-3F-0A-91-D2' },
        { text: '   Endereço IPv4 . . . . . : 192.168.0.77' },
        { text: '   Máscara de sub-rede . . : 255.255.255.0' },
        { text: '   Gateway padrão  . . . . : 192.168.1.1  <-- fora da sub-rede', tone: 'bad' },
        { text: '   Servidor DNS  . . . . . : 192.168.0.1' },
        { text: 'RESULTADO: IP válido, gateway em outra rede (192.168.1.0/24).', tone: 'head' },
      ],
      gateway: [
        { text: 'Disparando 192.168.0.1 com 32 bytes de dados:' },
        { text: 'Esgotado o tempo limite do pedido.', tone: 'bad' },
        { text: 'Esgotado o tempo limite do pedido.', tone: 'bad' },
        { text: 'Estatísticas: enviados = 4, recebidos = 0, perdidos = 4 (100%)', tone: 'warn' },
        { text: 'O PC tenta sair pelo gateway 192.168.1.1, que não existe aqui.', tone: 'muted' },
        { text: 'RESULTADO: não há rota válida para a rede local nem para fora.', tone: 'head' },
      ],
      internet: [
        { text: 'Disparando 8.8.8.8 com 32 bytes de dados:' },
        { text: 'Esgotado o tempo limite do pedido.', tone: 'bad' },
        { text: 'Esgotado o tempo limite do pedido.', tone: 'bad' },
        { text: 'Estatísticas: enviados = 4, recebidos = 0, perdidos = 4 (100%)', tone: 'warn' },
        { text: 'RESULTADO: sem gateway correto não existe caminho até a internet.', tone: 'head' },
      ],
      dns: [
        { text: 'Servidor:  192.168.0.1' },
        { text: 'Address:  192.168.0.1' },
        { text: '*** Tempo limite esgotado: nenhum servidor pôde responder.', tone: 'bad' },
        { text: 'RESULTADO: o DNS está configurado certo, mas está inalcançável.', tone: 'head' },
      ],
      renew: [
        { text: 'Liberando o endereço IP atual...' },
        { text: 'Renovando...' },
        { text: '   Endereço IPv4 . . . . . : 192.168.0.101' },
        { text: '   Gateway padrão  . . . . : 192.168.1.1  <-- continua errado', tone: 'bad' },
        { text: 'RESULTADO: o DHCP devolve o gateway errado. Corrija a opção 3.', tone: 'head' },
      ],
    },
  },
  {
    id: 's4',
    titulo: 'Só o site da escola abre',
    relato: 'Só o site da escola abre (pelo atalho salvo). Qualquer outro site dá erro de DNS.',
    contexto: 'PC-LAB-09 · Windows 11 · o atalho da escola aponta para um IP',
    cause: 'dns',
    layer: 'aplicacao',
    proof: 'dns',
    needed: ['cabo', 'ipconfig', 'gateway', 'internet', 'dns'],
    explicacao:
      'Ping no gateway e ping 8.8.8.8 funcionam: o link e o endereçamento estão corretos. Só o nslookup falha, porque o servidor DNS 192.168.0.53 não responde. O atalho da escola abre porque aponta direto para um IP, sem precisar de DNS — é falha de camada de aplicação.',
    correcao:
      'Trocar o DNS do computador (ou da opção 6 do DHCP) para 192.168.0.1 ou 8.8.8.8 e testar o nslookup de novo. O cabo, o IP e o gateway estão corretos.',
    outputs: {
      cabo: [
        { text: '> inspeção da tomada e da placa', tone: 'muted' },
        { text: '  LED de link do switch ....... VERDE', tone: 'ok' },
        { text: '  LED da placa de rede ........ VERDE' },
        { text: 'RESULTADO: o link físico está OK.', tone: 'head' },
      ],
      ipconfig: [
        { text: 'Configuração de IP do Windows', tone: 'head' },
        { text: '' },
        { text: 'Adaptador Ethernet:', tone: 'muted' },
        { text: '   Endereço IPv4 . . . . . : 192.168.0.63' },
        { text: '   Máscara de sub-rede . . : 255.255.255.0' },
        { text: '   Gateway padrão  . . . . : 192.168.0.1' },
        { text: '   Servidor DNS  . . . . . : 192.168.0.53', tone: 'warn' },
        { text: 'RESULTADO: IP, máscara e gateway corretos; o DNS é 192.168.0.53.', tone: 'head' },
      ],
      gateway: [
        { text: 'Disparando 192.168.0.1 com 32 bytes de dados:' },
        { text: 'Resposta de 192.168.0.1: bytes=32 tempo=1ms TTL=64', tone: 'ok' },
        { text: 'Resposta de 192.168.0.1: bytes=32 tempo=1ms TTL=64', tone: 'ok' },
        { text: 'Resposta de 192.168.0.1: bytes=32 tempo=2ms TTL=64', tone: 'ok' },
        { text: 'Estatísticas: enviados = 4, recebidos = 4, perdidos = 0 (0%)', tone: 'ok' },
        { text: 'RESULTADO: o gateway responde. A rede local está OK.', tone: 'head' },
      ],
      internet: [
        { text: 'Disparando 8.8.8.8 com 32 bytes de dados:' },
        { text: 'Resposta de 8.8.8.8: bytes=32 tempo=18ms TTL=117', tone: 'ok' },
        { text: 'Resposta de 8.8.8.8: bytes=32 tempo=17ms TTL=117', tone: 'ok' },
        { text: 'Estatísticas: enviados = 4, recebidos = 4, perdidos = 0 (0%)', tone: 'ok' },
        { text: 'RESULTADO: a conectividade IP até a internet está OK.', tone: 'head' },
      ],
      dns: [
        { text: 'Servidor:  UnKnown' },
        { text: 'Address:  192.168.0.53' },
        { text: '*** Tempo limite esgotado para 192.168.0.53.', tone: 'bad' },
        { text: '*** Não foi possível encontrar www.ifpr.edu.br por esse servidor.', tone: 'bad' },
        { text: 'RESULTADO: ping por IP funciona, nomes não resolvem -> DNS.', tone: 'head' },
      ],
      renew: [
        { text: 'Liberando o endereço IP atual...' },
        { text: 'Renovando...' },
        { text: '   Servidor DNS  . . . . . : 192.168.0.53  <-- continua o mesmo', tone: 'bad' },
        { text: 'RESULTADO: a opção 6 do DHCP entrega um DNS fora do ar.', tone: 'head' },
      ],
    },
  },
]

export const QUIZ = [
  {
    pergunta: 'O ping para 8.8.8.8 respondeu, mas o nslookup www.ifpr.edu.br deu tempo esgotado. Qual é a conclusão?',
    opcoes: [
      'O cabo está desconectado.',
      'O endereço IP está em APIPA (169.254.x.x).',
      'Há conectividade IP, mas a resolução de nomes (DNS) está falhando.',
      'O gateway está incorreto.',
    ],
    correta: 2,
    explicacao:
      'O ping 8.8.8.8 prova que link, IP e gateway funcionam. Se só o nslookup falha, o problema é o servidor DNS — camada de aplicação.',
  },
  {
    pergunta: 'O ipconfig mostra "Endereço IPv4: 169.254.10.5" e gateway em branco. O que isso indica?',
    opcoes: [
      'O DHCP não entregou um endereço, então o Windows usou APIPA.',
      'O servidor DNS está lento.',
      'O cabo está obrigatoriamente rompido.',
      'O firewall bloqueou o ping.',
    ],
    correta: 0,
    explicacao:
      'A faixa 169.254.0.0/16 é de autoconfiguração (APIPA). O Windows só a usa quando o DHCP não responde — por isso não há gateway nem DNS.',
  },
  {
    pergunta: 'Qual é a ordem mais eficiente para começar um diagnóstico de "não abre nenhum site"?',
    opcoes: [
      'nslookup -> ping 8.8.8.8 -> ipconfig -> cabo',
      'Verificar cabo/LEDs -> ipconfig -> ping no gateway -> ping 8.8.8.8 -> nslookup',
      'Formatar o computador e testar outro navegador',
      'ping 8.8.8.8 -> reiniciar o roteador -> nslookup -> ipconfig',
    ],
    correta: 1,
    explicacao:
      'Comece pela camada mais baixa (física), depois endereçamento, saída para a internet e, por fim, nomes. Assim cada resultado elimina um grupo de causas.',
  },
]

export const READING_GUIDE = [
  'ipconfig com 169.254.x.x ou "mídia desconectada" -> falha de endereçamento ou de link físico.',
  'ping 8.8.8.8 falha -> a saída para a internet está bloqueada: problema de rede (link, IP ou gateway).',
  'ping 8.8.8.8 ok e nslookup falha -> a rede funciona, mas os nomes não resolvem: problema de DNS.',
  'LED apagado / sem link -> nada além do cabo faz sentido testar antes.',
]
