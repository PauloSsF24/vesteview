# 👕 VesteView — Closet Inteligente

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Status](https://img.shields.io/badge/Status-Em_desenvolvimento-yellow?style=for-the-badge)

> Seu closet. Seu estilo. A combinação certa para cada dia.

## 📖 Sobre o projeto

O **VesteView** é uma aplicação web responsiva de gerenciamento de closet virtual e recomendação personalizada de looks. O objetivo é facilitar a escolha de roupas no dia a dia, considerando as peças disponíveis no guarda-roupa, as condições climáticas, a ocasião e as preferências do usuário.

O motor de recomendação inicialmente utilizará regras de compatibilidade e pontuação, sem depender de inteligência artificial generativa.

## ✨ Funcionalidades planejadas

- Splash Screen com identidade visual própria.
- Autenticação e gerenciamento de conta.
- Dashboard com informações climáticas e sugestões de looks.
- Cadastro, edição, exclusão e consulta de roupas e acessórios.
- Upload de fotografias e classificação por categoria, cor, tecido, ocasião e conforto térmico.
- Integração com OpenWeather para temperatura, sensação térmica, chuva, vento e umidade.
- Recomendações de combinações com base nas peças cadastradas.
- Histórico de looks utilizados, favoritos e filtros personalizados.
- Menu lateral recolhível e interface responsiva.

## 🛠️ Tecnologias

| Tecnologia | Finalidade |
| --- | --- |
| Next.js | Framework fullstack com App Router |
| React | Interface de usuário |
| TypeScript | Tipagem estática |
| Tailwind CSS | Estilização responsiva |
| shadcn/ui (Nova) | Componentes de interface |
| Supabase Auth | Autenticação (planejada) |
| PostgreSQL | Banco de dados (modelagem pendente) |
| Supabase Storage | Armazenamento de imagens (planejado) |
| OpenWeather API | Dados climáticos (integração planejada) |
| Framer Motion | Animações |
| Lucide React | Ícones |
| React Hook Form e Zod | Formulários e validação |
| Sonner | Notificações |
| date-fns | Manipulação de datas |
| Vercel | Hospedagem planejada |

## 🚀 Executando localmente

### Pré-requisitos

- Node.js (recomendado: 24 LTS)
- npm
- Git
- Conta no Supabase para as funcionalidades de backend
- Chave OpenWeather para a futura integração climática

### Instalação

Clone o repositório, substituindo `SEU-USUARIO` pelo proprietário do repositório:

```bash
git clone https://github.com/SEU-USUARIO/styloai.git
cd styloai
npm ci
```

Crie um arquivo `.env.local` a partir do `.env.example`. No Git Bash, utilize:

```bash
cp .env.example .env.local
```

Preencha as variáveis com as credenciais do seu projeto:

```env
NEXT_PUBLIC_APP_NAME=VesteView
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
OPENWEATHER_API_KEY=
```

A chave OpenWeather será necessária quando a integração climática for implementada. Não versione o `.env.local` nem exponha chaves privadas do Supabase no frontend.

Inicie o servidor:

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

### Verificações

```bash
npx eslint .
npm run build
```

## 📂 Arquitetura planejada

```text
VesteView/
├── public/
├── src/
│   ├── app/             # Rotas, layouts e endpoints
│   ├── components/      # Componentes reutilizáveis
│   │   └── ui/          # Componentes shadcn/ui
│   ├── config/          # Configurações
│   ├── constants/       # Constantes
│   ├── hooks/           # Hooks personalizados
│   ├── lib/             # Clientes e bibliotecas
│   ├── services/        # Serviços e regras de negócio
│   ├── schemas/         # Validações
│   ├── types/           # Tipos TypeScript
│   └── utils/           # Funções utilitárias
├── supabase/
│   └── migrations/      # Migrações SQL planejadas
├── .env.example
├── components.json
├── next.config.ts
└── package.json
```

A estrutura será expandida conforme o desenvolvimento. Diretórios vazios podem não aparecer no Git.

## 🗺️ Roadmap

- [x] Inicialização do projeto Next.js e configuração das dependências
- [x] Configuração do shadcn/ui com preset Nova
- [x] Criação do projeto Supabase e configuração das credenciais locais
- [ ] Modelagem do banco de dados, migrations, RLS e Storage
- [ ] Identidade visual
- [ ] Splash Screen
- [ ] Autenticação de usuários
- [ ] Layout principal e Squish Sidebar
- [ ] Dashboard
- [ ] CRUD de roupas e acessórios
- [ ] Integração com OpenWeather API
- [ ] Motor de recomendação de looks
- [ ] Histórico e favoritos
- [ ] Testes, documentação e deploy

## 🔒 Segurança planejada

O projeto utilizará Row Level Security (RLS) para isolar os dados dos usuários, armazenamento privado para fotografias e validação de dados no servidor. As chaves privadas de serviços externos permanecerão no backend.

## 📝 Convenções de desenvolvimento

O projeto adota Conventional Commits. Exemplos:

```text
feat: add clothing registration
fix: resolve authentication redirect
chore: configure project dependencies
docs: update project documentation
refactor: improve recommendation service
test: add clothing validation tests
```

## 📌 Status

Projeto em desenvolvimento. A configuração inicial está concluída; as funcionalidades de negócio e a modelagem do banco de dados ainda serão implementadas.

---

**VesteView** — Tecnologia e estilo para simplificar suas escolhas diárias.

## Identidade visual

![VesteView](public/brand/logo-light.svg)

Seu estilo, de forma inteligente. O componente `Logo` em `src/components/brand/logo.tsx` aceita as variantes `full` e `symbol`. A versão completa acompanha o tema da interface.

### Tipografia

O VesteView utiliza a família tipográfica Geist,
integrada através do next/font/google.

- Geist Sans: interface, títulos, botões e formulários.
- Geist Mono: informações técnicas e conteúdos monoespaçados.
- Idioma padrão: Português brasileiro (pt-BR).
- Suporte aos temas claro, escuro e sistema.

## Aparência

O VesteView acompanha o tema do sistema por padrão. O seletor permite escolher Claro, Escuro ou Sistema e salva a preferência no navegador em `vesteview-theme`. As cores ficam em `src/app/vesteview.css`. A rota `/design-system` demonstra o seletor, a marca e os controles sem gravar dados no Supabase.

## Splash do VesteView

A rota / exibe a marca por cerca de 1,5 s e consulta a sessão do Supabase. Uma sessão confirmada leva a /dashboard. Sem confirmação a tempo, a aplicação abre /login. A animação respeita o tema e a preferência por movimento reduzido. A proteção de dados e rotas deve ser validada no servidor.

## Autenticação do VesteView

Acesse /login, /register e /forgot-password. O cadastro envia full_name para a trigger de profiles. O proxy atualiza a sessão e /dashboard verifica o usuário no servidor. O painel provisório mostra o e-mail da sessão e permite sair neste dispositivo. A página /auth/confirm recebe o código pelo fragmento do link e só o valida após uma ação do usuário.

### Configuração no Supabase

1. Em Authentication, habilite o provedor Email, novos cadastros e a confirmação de e-mail. Use no mínimo 8 caracteres para senhas. O frontend usa esse mínimo no cadastro e na redefinição.
2. Em URL Configuration, use http://localhost:3000 como Site URL durante o desenvolvimento local. Registre o valor anterior caso já exista. Para produção, use a origem HTTPS real. Esta configuração afeta todos os e-mails desse projeto. Em projeto compartilhado, prefira um ambiente separado.
3. Somente se usar templates personalizados, em Email Templates, salve uma cópia dos modelos atuais. Em Confirm signup, substitua o link de confirmação pelo trecho abaixo.

    <a href="{{ .SiteURL }}/auth/confirm#type=email&amp;token_hash={{ .TokenHash }}">Confirmar meu e-mail</a>

4. Mantenha o modelo padrão de recuperação. Veja a seção de recuperação abaixo.

Use Site URL sem barra no fim. Desative o rastreamento de links do provedor se ele modificar os endereços. Os links antigos não validam este novo fluxo. Não compartilhe links de confirmação, cookies ou senhas. Para testar com endereços externos, confira as restrições de envio do Supabase e configure SMTP próprio quando necessário.

### Validação local

- Rode npx eslint . e npm run build. Depois inicie npm run dev.
- Em janela anônima, abra /dashboard diretamente. O navegador deve ir para /login sem mostrar dados privados.
- Confira o cadastro com senhas diferentes. Corrija, crie uma conta de teste, abra o e-mail e clique em Confirmar e entrar. Confira no Table Editor se o perfil tem o mesmo UUID da conta e o nome enviado.
- Recarregue /dashboard, saia e abra a rota novamente. Teste também uma senha incorreta e o login correto.
- Peça uma redefinição em /forgot-password. Abra o link recebido, escolha uma senha nova, saia e confirme que apenas a nova senha funciona. Tente reutilizar o mesmo link e confira a rejeição.
- Teste nos dois temas, no celular e com teclado. A rota /design-system continua pública.
- A sessão é verificada por página. Ao adicionar outras rotas privadas, inclua a autorização no servidor e amplie o matcher do proxy. O teste de isolamento de peças por RLS será feito com duas contas no CRUD.

## Recuperação com e-mail padrão

No Supabase, mantenha o template padrão Reset password. Em Authentication → URL Configuration → Redirect URLs, inclua http://localhost:3000/auth/recovery. Em produção, acrescente o equivalente com o domínio HTTPS real. A origem deve corresponder à usada no navegador.

Use /forgot-password para solicitar um novo link. Abra somente a mensagem mais recente no mesmo dispositivo, navegador e perfil. O servidor troca o código PKCE por uma sessão e redireciona para /reset-password. A página exige sessão válida e também permite alterar a senha da própria conta já autenticada. Um retorno inválido mostra a opção de solicitar novo link. Não compartilhe URLs recebidas nem logs com códigos.

Teste em uma janela anônima mantida aberta desde a solicitação. Salve a nova senha, saia do painel e confira que somente a senha nova funciona. Verifique ainda um link já usado. Em caso de erro, confira os logs de Auth e o limite de envio.

## Etapa 06 — Navegação privada

O grupo `src/app/(private)` compartilha o menu lateral, o perfil e os controles de tema. Cada página verifica a sessão no servidor com `account()`. O proxy renova os cookies. As consultas futuras devem manter as políticas RLS.

No desktop, a preferência de menu recolhido fica no navegador. Em telas menores, abra o menu pelo botão superior e feche com Escape, toque externo ou seleção de uma rota.

A página inicial oferece atalhos. Clima, closet, cadastro, sugestões, favoritos, histórico e configurações têm telas provisórias.

### Teste manual

- Abra /dashboard sem sessão e confira o retorno a /login.
- Entre, confira o nome e as iniciais, recolha o menu e recarregue.
- Navegue pelas oito páginas. Confira o destaque exclusivo em /closet/new.
- Alterne os temas, teste o teclado e experimente uma largura de 320 px.
- Saia da conta e abra /closet diretamente. O acesso deve exigir login.

## Etapa 07 — Dashboard e clima

A saudação usa a hora do navegador. Em /weather, busque uma cidade brasileira pelo nome, sem o estado, e selecione um resultado. O perfil guarda o nome e o estado em profiles.city e BR em country_code. Uma nova escolha substitui a anterior. O servidor envia o termo da busca e depois as coordenadas da cidade ao Open-Meteo, sem e-mail ou identificador de conta. Não usa GPS. A consulta é feita ao abrir a página ou ao atualizar pelo botão. Em caso de nomes iguais dentro do mesmo estado vale o primeiro resultado da API.

Temperatura e sensação em °C, vento em km/h, umidade e maior probabilidade de precipitação do dia em %. Os valores são arredondados para exibição. A previsão inclui hoje e os quatro dias seguintes. A API gratuita é destinada a uso não comercial. Antes da exploração comercial, ajuste o provedor ou contrate a licença adequada.

Fontes: [Open-Meteo](https://open-meteo.com/), [GeoNames](https://www.geonames.org/), [licença dos dados](https://creativecommons.org/licenses/by/4.0/), [condições da API](https://open-meteo.com/en/pricing).

O resumo conta peças, favoritos e registros de uso (incluindo repetições) do usuário autenticado. O traço indica contagem indisponível. A primeira sugestão usa até as 1.000 peças mais recentes e respeita os limites inclusivos de sensação térmica. Prioriza itens para chuva se houver precipitação agora ou probabilidade máxima de pelo menos 50%. Combina parte superior e inferior ou uma peça inteira, com calçado e camada externa quando aplicável. Não grava looks nem histórico automaticamente. O cadastro de peças será implementado na etapa 08. Ocasião, cor, preferências, acessórios e rotação de looks ficam para etapas posteriores.

Os arquivos loading.tsx permanecem nas rotas. A etapa não exige migração SQL nem alteração de .env.local.

## Etapa 08.1 — Cadastro de peças

Em /closet/new, informe nome e categoria. Descrição, foto, cor, tecido ou material, ocasiões, faixa de sensação térmica e uso na chuva são opcionais. Cada limite ausente deixa aquele lado da faixa aberto. A faixa é inclusiva. A tela usa as categorias e ocasiões do Supabase.

O servidor confere a sessão, associa a peça à conta autenticada e valida os campos, o tipo declarado, a assinatura inicial e o tamanho da foto. O navegador confere se a foto abre. O arquivo original (inclusive metadados, se presentes) vai para o bucket privado clothing-images em uma pasta com o ID do usuário. Limite de 5 MiB por imagem JPEG, PNG ou WebP. Não há link público nem chave administrativa. A etapa pressupõe as migrações de banco, políticas e Storage da etapa 02.

O POST /closet/new/save grava a foto, a peça e os vínculos de ocasiões. Em falhas conhecidas, tenta remover as gravações parciais. Storage e banco não compartilham uma transação. Se houver interrupção ou falha na limpeza, confira os registros e o bucket antes de repetir o envio. Em produção, confira também o limite de upload da hospedagem.

Após salvar, confira a contagem no início. Uma peça inteira compatível ou uma combinação de parte de cima e parte de baixo pode gerar uma sugestão quando há clima disponível. A galeria e a edição serão implementadas nas etapas seguintes.

## Etapa 08.2 — Galeria do closet

Em /closet, busque peças pelo nome, com ou sem acentos. Combine categoria, cor, ocasião, temperatura e a opção Para chuva. A ordenação inicial é por cadastro mais recente. A lista e a grade abrem os mesmos detalhes, inclusive descrição, material e ocasiões. Feche pelo botão, pela tecla Escape ou clicando fora do painel.

Ideal para hoje consulta a sensação térmica da cidade salva pelo usuário e preenche a temperatura. As extremidades da faixa são inclusivas. Um limite vazio é aberto e peças sem limites também aparecem. A chuva é uma escolha independente. Sem clima disponível, ainda é possível filtrar manualmente.

Os metadados das peças são consultados em lotes e filtrados no navegador. A tela revela 12 peças por vez. A rota /closet/photo confere a sessão e a propriedade da peça antes de buscar a imagem privada em clothing-images. Não exige bucket público, chave administrativa ou migração. A paleta mostra amostras das cores conhecidas e dos códigos hexadecimais de seis dígitos. Outros tons aparecem pelo nome.

A galeria é de consulta. Edição e exclusão fazem parte da etapa seguinte.

## Etapa 08.3 — Gerenciamento de peças

Abra uma peça em /closet. Editar peça abre o formulário preenchido. Para manter a imagem atual, deixe a foto como está. Troque, remova ou restaure a imagem antes de salvar. Cancelar descarta a edição. Em Excluir, confirme pelo nome da peça ou cancele. A remoção é permanente. Os vínculos com ocasiões e looks são removidos em cascata. Os looks, favoritos e registros de uso permanecem e um look pode ficar sem peças.

A etapa usa Sonner e requer a migração supabase/migrations/202612210001_manage_clothing.sql da etapa 08.3. Ela cria a função vesteview_manage_clothing, executada com as permissões da sessão e RLS, e não altera peças ao ser instalada. Execute uma vez no SQL Editor do projeto ou siga o fluxo de migrações do repositório.

A gravação usa updated_at para detectar conflitos. Dados e ocasiões são alterados em uma única transação no banco. O Storage é separado. Uma imagem nova recebe um caminho próprio. A imagem anterior só é removida após confirmação da gravação e verificação de referências. Em falha de rede com resultado incerto, a aplicação preserva as imagens. Se houver aviso de limpeza, confira a peça e o bucket privado antes de tentar novamente. Não é necessário usar credenciais administrativas na aplicação.

## Etapa 08.4 — Look do dia com fotos

No dashboard, clique em uma peça para abrir os detalhes ou em Ver look completo para ir a /outfits. A visualização ampliada exibe a função de cada peça no look, categoria, cor se disponível, faixa térmica e marcação para chuva. O botão de atualizar consulta os dados novamente. O look é recalculado pela rota aberta, sem registro automático no histórico ou nos favoritos.

A sugestão considera as 1.000 peças mais recentes. A base precisa de uma peça inteira ou de uma parte de cima e uma de baixo. Quando compatíveis, entram um calçado e até um acessório. O casaco entra abaixo de 18 °C ou, se adequado para chuva, abaixo de 25 °C em condições de chuva. O critério de chuva usa a previsão de precipitação máxima de pelo menos 50% no dia ou os códigos atuais de garoa, chuva, pancadas de chuva e trovoada. A mensagem conta só as peças marcadas para chuva na combinação. A marcação é informada pelo usuário.

As imagens usam a rota privada /closet/photo e a versão da peça. Sem foto indica ausência de imagem cadastrada. Foto indisponível indica falha na leitura. As consultas respeitam a sessão do usuário. Não há migração SQL nem dependência nova.

## Etapa 09 — Clima inteligente

Em /weather, escolha uma cidade brasileira ou use a cidade salva no perfil. O painel mostra o clima atual, a sensação, a umidade, o vento e a chance de precipitação por hora. O UV é o máximo diário. Os horários do sol e da previsão usam a hora local da cidade. O traço indica dado ausente.

Escolha uma das sete datas, incluindo hoje. Hoje abre em Agora e mostra até 24 horários a partir da referência da API, inclusive após a meia-noite. Nas demais datas o padrão é meio-dia ou o primeiro horário disponível. Clique em um horário para atualizar o painel, os conselhos e o look. Voltar para agora retorna à previsão atual. A busca de cidade salva a nova escolha, mas a seleção de dia e hora é temporária e não grava um look no histórico.

As recomendações usam a sensação térmica da saída e os dados disponíveis nas seis horas a partir dela. O alerta de chuva considera probabilidade de precipitação de pelo menos 50% ou códigos de chuva, garoa, pancadas ou trovoadas. A máxima diária é mostrada separadamente. Uma queda prevista de pelo menos 5 °C na sensação sugere uma camada extra. Abaixo de 18 °C sugerimos casaco e a partir de 28 °C sugerimos roupas leves. No fim da previsão, a análise usa só os horários restantes.

A seleção considera as mesmas 1.000 peças mais recentes do dashboard. As combinações são calculadas no servidor. As fotos usam a rota privada da galeria. Não há nova tabela, dependência ou variável de ambiente. Esta etapa substitui a previsão de cinco dias da etapa 07 e o critério de chuva baseado no máximo diário da etapa 08.4.

Dados de [Open-Meteo](https://open-meteo.com/), com temperaturas e horários formatados e sugestões calculadas pelo VesteView. [Documentação](https://open-meteo.com/en/docs) e [licença dos dados](https://creativecommons.org/licenses/by/4.0/). A API gratuita é para uso não comercial.

## Etapa 10.1 — Compatibilidade climática

O Início, as Sugestões de looks e a página Clima explicam as escolhas em “Por que este look?”. A previsão considera a saída e os horários disponíveis nas seis horas seguintes, excluindo o instante final.

- Limites de conforto são inclusivos. A peça sai da seleção se a sensação na saída estiver fora da faixa. Dentro dela, recebe 30 pontos de conforto se a previsão permanecer na faixa ou 17 se sair mais tarde.
- Sem limites, a base é 15 pontos. A partir de 28 °C ou abaixo de 18 °C, o corte e o tecido ajudam a ordenar as roupas. A pontuação térmica fica entre 0 e 30. São estimativas e o tecido por si só não determina o conforto.
- Se houver previsão de chuva na janela, peças marcadas como adequadas recebem mais 15 pontos. A pontuação interna não representa uma probabilidade.
- Uma peça inteira compete com a média da parte de cima e da parte de baixo. Empates favorecem o conjunto de duas peças e, na mesma categoria funcional, o primeiro item na ordem de cadastro mais recente.
- Casacos entram no frio, em quedas de pelo menos 5 °C para menos de 18 °C ou, se adequados para chuva, com tempo chuvoso abaixo de 25 °C. Também respeitam os limites de saída.

A consulta continua limitada às 1.000 peças mais recentes por usuário. Nenhuma migração de banco é necessária.

## Etapa 10.2 — Harmonia de cores

O Início, as Sugestões de looks e o Clima exibem uma paleta com os nomes das cores cadastradas. Abra “Por que este look?” para ler a explicação. As amostras são aproximações do texto cadastrado. As fotos continuam privadas e não são analisadas.

A etapa 10.1 determina o formato do look e as peças com a maior pontuação climática em cada posição. Quando há empate, a harmonia das cores entra antes da ordem de cadastro. Comparamos pares de cores e usamos a média como referência de até 25 pontos. Como todas as opções têm o mesmo número de peças, ordenar pela soma produz a mesma classificação.

- Mesma família cromática recebe 25 pontos, pares com neutros recebem 23, tons vizinhos recebem 22, complementares recebem 20 e demais contrastes recebem 15. São preferências de estilo ajustáveis no código.
- Cores ausentes ou desconhecidas aparecem com ? e não somam pontos. Uma peça pode ser selecionada mesmo sem cor.
- Para manter a previsão semanal rápida, o motor reúne opções equivalentes por família e conserva até 16 combinações parciais por rodada. Essa busca pode deixar de avaliar algumas combinações em closets grandes.
- A classificação é uma estimativa visual. Uma paleta monocromática, por exemplo, pode reunir azul-claro e azul-marinho.

Não requer migração nem dependências adicionais.

## Etapa 10.3 — Sugestões por ocasião

Em Sugestões de looks, a página consulta as ocasiões disponíveis no Supabase. A seleção fica na URL, por exemplo `/outfits?ocasiao=work`. O botão Limpar ocasião volta à sugestão geral. O Início e o Clima continuam independentes do filtro.

A ocasião é um filtro obrigatório quando selecionada. A consulta considera as 1.000 peças mais recentes da conta. Cada peça, inclusive calçado e acessório, precisa estar vinculada à ocasião. Uma peça pode participar de várias ocasiões. A seleção respeita os limites térmicos, avalia o clima e usa a harmonia de cores no desempate.

Se faltar uma parte de cima ou de baixo, edite as ocasiões no closet ou cadastre uma peça inteira. Se a base estiver disponível e os limites térmicos impedirem a combinação, confira a previsão. Uma opção inválida na URL exibe um aviso e a sugestão geral.

A implementação utiliza as tabelas existentes occasions e clothing_occasions. Não requer migração.

## Etapa 10.4 — Múltiplas sugestões

Em Sugestões de looks, o carrossel apresenta até três opções para a ocasião e a previsão atuais. A primeira usa a recomendação da etapa 10.3. O Início e o Clima mantêm uma sugestão por vez.

A base de um look é uma peça inteira ou um par formado por parte de cima e parte de baixo. Para gerar alternativas, o motor exclui pelo menos uma peça principal de cada base já apresentada e testa também uma seleção sem nenhuma das peças principais anteriores. Ele compara as candidatas pela média da pontuação climática da base e prefere maior variedade em empates. A harmonia de cores continua sendo avaliada em cada chamada do motor. A busca é limitada e não ordena todas as combinações possíveis.

A comparação usa os identificadores das peças. Dois cadastros com fotos idênticas ainda contam como itens diferentes. É possível repetir sapatos, acessórios e casacos. Todos os itens continuam sujeitos à ocasião e aos limites térmicos na saída.

Os detalhes das peças são consultados em conjunto. As setas mudam a opção localmente, com paleta, motivos e avisos próprios. Ao recarregar a página, a ocasião permanece na URL e a primeira sugestão volta a ser exibida. Nenhuma migração é necessária.

## Etapa 10.5 — Meu estilo

Em Configurações, escolha estilos, cores favoritas, cores a evitar, paleta e sensibilidade térmica. Salve para aplicar ao Início, às Sugestões de looks e ao planejamento em Clima. Restaurar padrão só tem efeito persistente após salvar.

O perfil utiliza a coluna existente profiles.style_preferences (text[]) com entradas prefixadas por vv1:. A ação de servidor valida as escolhas e usa o ID da sessão. Preserva entradas externas ao formato reconhecido. A cidade permanece independente. A leitura de preferências indisponível no motor usa os padrões. Na tela de configuração, uma falha de leitura bloqueia a edição.

A ocasião e os limites na saída continuam obrigatórios. Sinto mais frio reduz em 2 °C a estimativa usada para as peças sem limites e para decidir sobre casacos. Sinto mais calor soma 2 °C. A previsão exibida e os limites pessoais são verificados com valores reais da API.

Em empate climático, a cor favorita vale 5 pontos, a paleta vale 2 e a afinidade com um ou mais estilos vale 3 no total. Uma cor a evitar recebe −10 no lugar desses pontos e ainda pode aparecer. A harmonia resolve novos empates. O motor estima estilo por categoria, nome, tecido e cor cadastrados. Os tons são aproximados por família de cor. Não há análise das fotos.

## Etapa 11 — Favoritos

Execute a migração 202612240001_vesteview_favorites.sql no Supabase antes de salvar o primeiro look. Ela instala public.vv_save_favorite com permissões de quem chama e utiliza as políticas de acesso existentes. A gravação é transacional e serializada por usuário. A função compara os IDs das peças independentemente da ordem, do nome e da ocasião. Repetir a mesma combinação mantém o primeiro nome.

Use Favoritar look no Início, nas Sugestões ou no Clima. O coração preenchido abre uma confirmação de remoção. A página /favorites apresenta oito looks por página, em ordem de salvamento mais recente, com paleta e detalhes das peças. O contador do Início acompanha as mudanças.

Desfavoritar remove somente o vínculo na tabela favorites. As roupas e o histórico são preservados. As fotos e os dados refletem o closet atual. Ao excluir uma roupa, ela sai das combinações que a utilizavam. Looks sem a base necessária ficam identificados como incompletos.

## Etapa 12.1 — Registro de uso

Aplique a migração `202612250001_vesteview_wear.sql` após a de favoritos. A função `vv_record_wear` usa a sessão autenticada e as políticas RLS existentes. Cada conta pode registrar uma combinação de IDs uma vez por dia de Brasília. Os nomes do look e das peças ficam guardados como estavam no registro. Dados antigos sem IDs permanecem fora da deduplicação. Datas anteriores usam meio-dia local como referência técnica.

Use **Vou usar este look** no Início, em Sugestões, nos Favoritos completos ou no Clima em **agora**. O registro independe de favoritar. O Início exibe o total e o Histórico mostra os 10 usos mais recentes. Esta etapa ainda não inclui calendário nem exclusão de usos.

## Etapa 12.2 — Histórico completo

A página /history usa a migração da etapa 12.1 e os favoritos da etapa 11. O período padrão é o mês atual em Brasília. As setas trocam o mês. Quando há um intervalo explícito ou todo o histórico está selecionado, as setas mudam apenas a página do calendário. A seleção de um dia restringe a lista, mantendo os totais do período e da busca.

O histórico usa seis registros por página. A consulta lê as ocorrências do período em lotes de 200 para calcular os totais no servidor. A busca ignora maiúsculas e acentos e considera os nomes salvos na data do uso. As fotos e os detalhes são os atuais. Registros sem IDs não contam como peças distintas. Apenas combinações completas disponíveis podem ser favoritadas.

Excluir um uso apaga somente a linha de outfit_history da conta autenticada. A ação é definitiva e atualiza o contador no Início.

## Etapa 12.3 — Rotação de looks

Início, Sugestões e Clima usam o último dia de uso de cada peça da conta autenticada. O servidor lê datas e IDs em lotes de 200, uma vez por requisição. Se a consulta falhar, a seleção segue sem o histórico. Dados antigos sem IDs continuam fora da rotação. Registrar ou excluir um uso atualiza as três telas e o Histórico.

O filtro de ocasião e os limites térmicos permanecem obrigatórios. Entre opções com a mesma pontuação de clima, a rotação soma pontos às preferências antes da harmonia das cores. Uso na data de referência vale −6, no dia anterior −4, há 2 ou 3 dias −2 e há 4 a 6 dias −1. De 7 a 13 dias o ajuste é zero, de 14 a 29 dias +1 e a partir de 30 dias +1,5. Peças sem uso registrado recebem +2 quando há histórico identificável. Calçados e acessórios recebem 25% desses ajustes.

Se a combinação completa apareceu nos últimos sete dias, o motor testa uma exclusão por posição. Prefere trocar as peças principais, preserva a pontuação climática e não aumenta a quantidade de cores marcadas para evitar. É uma busca limitada, portanto pode haver repetição. O histórico não bloqueia peças. As explicações mostram as datas registradas ou a ausência de uso. A referência é o dia de Brasília, avançando até a data escolhida em previsões futuras.

## Etapa 12.4 — Conforto climático

Início, Sugestões e Clima consultam a previsão horária numa janela de até seis horas a partir da saída. A pontuação usa a sensação térmica e a sensibilidade do perfil. Os números mostrados permanecem os da previsão.

- Frio abaixo de 18°C após o ajuste do perfil. Se o frio vier depois, a camada extra é avaliada para a sensação daquele horário. Uma queda de 5°C ou mais que termina no calor gera uma informação sobre a mínima.
- Vento a partir de 25 km/h com sensação ajustada abaixo de 21°C na mesma hora favorece uma camada leve. A partir de 35 km/h há um aviso de vento. O motor não desconta graus extras.
- A partir de 35°C de sensação prevista há um aviso de calor intenso, inclusive se o pico vier depois da saída.
- Os códigos de chuva e a probabilidade horária acionam o critério de chuva. Uma peça marcada recebe 9 pontos com código de chuva e probabilidade abaixo de 50% ou ausente, 15 a partir de 50% e 19 a partir de 70% ou com trovoadas. A chance máxima diária é apenas informativa.
- Esses limites são escolhas de produto para orientar o vestuário. A disponibilidade de peças, os limites pessoais e a ocasião podem impedir que um casaco apareça mesmo quando o aviso recomenda levar um.

## Etapa 12.5 — Conforto ao longo do dia

A previsão disponível nas seis horas a partir da saída orienta a escolha da parte de cima, parte de baixo e peça inteira. Para peças sem limites térmicos, 40% da estimativa de conforto vêm da saída, 35% da média das pontuações por horário e 25% dos extremos relevantes. Quando há frio e calor, os extremos dividem esse peso. Os critérios de chuva e rotação continuam ativos. A previsão não se estende além dos horários disponíveis.

A faixa de temperatura definida no closet tem prioridade sobre estimativas. Uma peça incompatível na saída fica de fora. Entre peças da mesma função, o motor prioriza as que atravessam o período sem violar limites cadastrados. Se faltar uma opção assim, pode sugerir uma que serve na saída e avisar em “Por que este look?” sobre o desconforto posterior.

Uma camada para frio ou vento é avaliada nos horários em que será necessária. Se a necessidade começar depois da saída, a galeria distingue “Usar na saída” de “Levar” e mostra o primeiro horário previsto. A camada permanece parte do look nos favoritos e registros. A indicação de horário pertence à previsão consultada.

## Etapa 13.1 — Montador visual de looks

Em Sugestões de looks, use Montar look para abrir /outfits/new. Selecione uma peça única ou combine parte de cima e parte de baixo. Camada extra, calçado e acessório são opcionais. Cada posição aceita uma peça. Trocar entre peça única e partes separadas pede confirmação. Desfazer restaura a última alteração da montagem.

A busca por nome e os filtros de tipo, cor e ocasião só afetam o catálogo. A montagem manual mostra a paleta e os limites térmicos, sem aplicar o ranking do clima. O rascunho é temporário. Um look completo pode ser favoritado ou ter o uso registrado. Limpar o look não apaga favoritos, usos nem peças.

## Etapa 13.2 — Trocas nas sugestões

Em /outfits, use Trocar peça abaixo de uma foto para ver opções do closet com a mesma função. O clique na foto continua abrindo os detalhes. A troca mantém as demais peças. O filtro de ocasião permanece ativo. As opções seguem a pontuação do clima, as preferências e a rotação. Peças com limites cadastrados fora do período de uso previsto ficam de fora. Para as demais, o conforto é estimado. Casacos levados para mais tarde usam o período da camada. A consulta utiliza o mesmo conjunto de até 1.000 peças das sugestões.

O carrossel mantém as edições de cada sugestão enquanto a lista original permanece aberta. É possível voltar à peça original ou restaurar a sugestão inteira. A paleta, os avisos de chuva, as justificativas, os favoritos e o registro de uso acompanham a combinação exibida. Salve nos favoritos antes de sair, recarregar ou mudar de ocasião. Registrar uso pode gerar novas sugestões pela rotação. Restaurar não apaga favoritos nem registros.

## Etapa 13.3 — Meus looks

A coleção privada em /my-looks guarda combinações nomeadas do montador e das sugestões. A busca considera o nome do look e das peças. Os filtros permitem escolher uma cor, ver combinações favoritas ou localizar looks para revisão. Editar look abre o montador. Salvar alterações permite renomear e confirmar a composição. Duplicar cria uma cópia independente. Excluir exige confirmação e afeta apenas o item da coleção.

A tabela personal_looks da migração 202612270001_personal_looks.sql usa RLS por conta. As revisões impedem que edições antigas sobrescrevam versões recentes. O banco valida a propriedade das peças e a composição. As fotos e os nomes das peças acompanham o closet. Se uma peça for removida ou houver conflito entre as categorias, a coleção permite revisar o look ou excluí-lo. A coleção não importa favoritos automaticamente. O coração é compartilhado por combinações com as mesmas peças. Favoritos e registros de uso permanecem independentes das edições da coleção.

## Etapa 14.1 — Perfil do usuário

Abra /profile pelo avatar no menu ou em Configurações → Meu perfil. O nome de exibição fica em profiles.full_name e abastece a saudação do dashboard e o menu. E-mail e data de criação são lidos do Supabase Auth. A data segue o horário de Brasília. A edição não altera credenciais nem metadados de autenticação.

A migração 202612270002_profile_avatar.sql adiciona profiles.avatar_id e cria o bucket privado vesteview-avatars. O navegador aceita JPG, PNG ou WebP de até 5 MB, recorta o centro e gera uma prévia quadrada em JPEG de 512 × 512 pixels. Apenas ao salvar o app envia o JPEG de até 512 KiB. Sem foto, o menu usa iniciais. A rota de foto exige autenticação e verifica a versão do avatar da conta. A atualização confere a versão do perfil e tenta remover o arquivo antigo após confirmar a gravação. Em falha de limpeza ou comunicação, podem restar arquivos privados sem vínculo.

## Etapa 14.2 — Senha e e-mail

Em /profile, Segurança e acesso permite alterar a senha com a senha atual, solicitar um código quando exigido e iniciar a troca do e-mail. O endereço exibido vem do usuário autenticado no Supabase. O indicador de força é uma estimativa local.

Use Supabase JS 2.102.0 ou superior na linha 2.x. Configure NEXT_PUBLIC_SITE_URL com a origem da aplicação, HTTPS em produção. Autorize a rota /auth/email-change dessa origem no Supabase. Preserve /auth/recovery. Use o modelo de troca de e-mail com {{ .ConfirmationURL }} e abra os links no navegador de origem. Mantenha a confirmação dupla de e-mail ativa e verifique a exigência da senha atual no provedor. Os limites de envio do Supabase continuam valendo após a contagem local.

## Etapa 14.3 — Gerenciamento de sessões

Em Meu perfil → Sessões e dispositivos, confirme a saída desta sessão (local), das demais (others) ou de todas (global). A barra lateral continua encerrando apenas a sessão atual. A ação no servidor verifica o usuário e o identificador da sessão da página antes de chamar o Supabase. Se a sessão mudar, atualize a página.

A revogação impede a renovação. Tokens de acesso emitidos podem funcionar até expirar. O painel não enumera dispositivos nem exibe IPs ou tokens. Não requer migração SQL ou chave administrativa.

## Etapa 14.4 — Privacidade e exclusão de conta

Em Meu perfil, a exclusão requer senha atual, confirmação escrita e aceite explícito. SUPABASE_SECRET_KEY é exclusiva do servidor. VESTEVIEW_DELETE_SCOPE ausente desativa a operação, um UUID permite somente essa conta e all libera para todas as contas compatíveis. O servidor verifica usuário e sessão. Contas com MFA verificado ficam bloqueadas até existir confirmação de segundo fator.

O processo confere os dois buckets privados, remove as fotos do usuário, verifica novamente as pastas e exclui o usuário via Auth Admin. As chaves estrangeiras ON DELETE CASCADE das migrações do projeto removem os registros relacionados. Storage e Auth não compartilham transação. Uma interrupção pode deixar a conta sem algumas fotos. Arquivos fora do padrão bloqueiam a operação. Não há promessa de remoção imediata de backups, logs ou cópias locais. Tokens emitidos podem valer até expirar.

## Etapa 15 — Estatísticas do guarda-roupa

Acesse Estatísticas no menu ou /history/stats. Os filtros usam o calendário de Brasília e incluem o dia atual. Cada registro equivale a um uso e cada data com registros conta uma vez. A contagem de peças distintas usa os identificadores preservados no histórico. Registros sem identificadores contam apenas para usos, dias e frequência.

O percentual de uso considera somente peças do closet atual. A última utilização considera todo o histórico. O destaque de 30 dias mede o tempo desde o último uso registrado ou desde o cadastro. As cores e os favoritos refletem o estado atual. Looks com o mesmo conjunto de IDs contam como a mesma combinação, independentemente da ordem e do nome.

As consultas paginadas reutilizam a sessão, o histórico, as políticas de acesso e o closet. O cálculo percorre o histórico completo por usuário. Avalie o tempo de carregamento com contas grandes antes da publicação. Não há migração SQL, dependência nova ou uso da chave administrativa.

## Etapa 16.1 — Interface compartilhada

As páginas privadas usam a estrutura de navegação do layout e os estilos de workspace.css, dentro de .vv-workspace. A paleta continua em vesteview.css. O cabeçalho mostra a localização no desktop e reúne menu, marca e temas no celular. O seletor usa compactOnMobile para manter nomes acessíveis quando mostra apenas ícones.

A hierarquia de navegação fica em components/navigation/location.ts. A área de conteúdo usa .vv-main, largura máxima de 72rem e margens fluidas. Os painéis com rounded-3xl border bg-card compartilham bordas, raio e sombra. Os campos com borda, as ações principais, os diálogos e o foco usam os mesmos tokens na área privada. As preferências de movimento reduzido e os temas continuam disponíveis.

## Etapa 16.2 — Página inicial

O Dashboard reúne a previsão dos próximos quatro horários disponíveis na hora local da cidade, o look do dia e o resumo do closet. O banner inclui um atalho para montar um look. O acesso rápido inclui as estatísticas. Os estilos ficam restritos à tela inicial. Não há alteração no banco ou nas variáveis de ambiente.

## Etapa 16.3 — Meu Closet

A galeria adapta a quantidade de colunas à largura do conteúdo. Em telas compactas, o botão Filtros revela categoria, cor, ocasião e sensação térmica. Busca, Ideal para hoje e Para chuva continuam visíveis. Os filtros ativos podem ser removidos individualmente. A listagem mantém a ordenação e os lotes de 12 peças. A atualização usa os componentes de detalhes e as consultas existentes.

## Etapa 16.4 — Cadastro e edição de peças

O formulário compartilhado oferece prévia da foto com nome e tamanho do novo arquivo, paleta com nomes e tom livre, contadores de descrição e ocasiões e resumo da faixa térmica. A foto pode ser restaurada durante a edição antes de salvar. Os limites são opcionais e aceitam uma casa decimal. As rotas de gravação e o banco permanecem iguais.

## Etapa 16.5 — Clima e previsão do tempo

A tela Clima mostra a faixa térmica de cada dia na mesma escala semanal. Em telas compactas, cada dia ocupa uma linha. A seleção de horário exibe a sensação térmica e um atalho para a sugestão correspondente. A busca de cidades indica o andamento da gravação. Os horários usam a hora local da cidade. A integração meteorológica, o cálculo dos looks e as regras de registro de uso permanecem iguais.

## Etapa 16.6 — Sugestões de looks

Em /outfits, as ocasiões se adaptam à largura disponível. Com várias sugestões, as setas percorrem os looks e os números permitem ir direto a uma combinação. As trocas são locais a cada sugestão durante a navegação no carrossel. Restaurar sugestão desfaz apenas as trocas do look exibido. A busca na janela de troca aparece a partir de três alternativas. O aviso de chuva usa a previsão já calculada pelo aplicativo. O algoritmo, a persistência e os componentes compartilhados da galeria e da paleta permanecem iguais.

## Etapa 16.7 — Montador de looks

Em /outfits/new, selecione um espaço do look para filtrar o closet ou use o atalho para peça única. A galeria destaca as peças em uso e indica se a ação vai adicionar, trocar ou remover. A barra de revisão mostra a última mudança e permite desfazer uma ação ou voltar à prévia. Ao substituir uma peça única por uma parte de cima ou de baixo, complete a combinação antes de salvar. Durante a edição, é possível cancelar mesmo com a seleção incompleta.

## Etapa 16.8 — Meus looks e Favoritos

As coleções usam a mesma apresentação para fotos, paleta e avisos de revisão. Em Meus looks, combine busca, cor e situação com a ordenação por última alteração ou nome. Limpar filtros mantém a ordenação escolhida. Em Favoritos, a ação de remoção conserva as peças, as combinações pessoais e o histórico. Looks com peças ausentes não oferecem registro de uso.

## Etapa 16.9 — Histórico de looks

O histórico agrupa registros por data de uso, com os mais recentes primeiro. Datas e períodos seguem o horário de Brasília. Os atalhos incluem o mês atual, 7, 30 ou 90 dias e todo o histórico. A busca considera os nomes registrados na data do uso. Fotos e paleta mostram as peças atuais. Cada ponto representa um uso, até três pontos por dia. Selecione um dia para restringir a lista sem alterar os indicadores do período. Se a busca ou o período não tiver equivalente em Estatísticas, o link abre a visão geral.

## Etapa 16.10 — Estatísticas e gráficos

A tela exibe frequência semanal, cobertura do closet atual, participação das peças nos usos e as cinco combinações mais usadas. Selecione uma barra para ver a porcentagem e as datas do dia da semana. Cada data abre o Histórico. Na paleta, selecione uma cor para destacar sua proporção no closet atual. Favoritos atuais e distribuição de cores independem do período. Uma combinação pode conter várias peças, então as porcentagens de uso das peças não precisam somar 100%.

## Etapa 16.11 — Perfil e Configurações

Em /profile, os atalhos levam à identificação, à segurança e, quando a sessão é verificada, às sessões e à privacidade. Em /settings, as escolhas de estilo, paleta e conforto indicam a seleção com uma marca de verificação. As duas páginas usam account-view.css. As regras de acesso, de exclusão e de cálculo das sugestões continuam iguais.

## Etapa 16.12 — Autenticação e revisão visual geral

Login, cadastro, recuperação, nova senha, confirmação de acesso e resultado da alteração de e-mail compartilham AuthShell e auth-view.css. O cabeçalho usa o seletor de tema compacto no celular. As telas mantêm os mesmos destinos, validações e chamadas ao Supabase.

Na revisão visual, confira os temas, a navegação por teclado e a largura das páginas públicas e privadas. Teste também links incompletos, campos inválidos e avisos de envio.

## Etapa 17.5.2 — Miniaturas privadas

A rota /closet/photo usa sharp no servidor após autenticar o usuário, conferir a peça e baixar a imagem privada. O parâmetro thumb=small limita o lado maior a 256 px e thumb=card a 640 px. A conversão WebP mantém a proporção e só substitui a resposta quando reduz o arquivo. Sem o parâmetro, a rota entrega o original. Arquivos pequenos, animações detectadas e falhas de conversão mantêm o original. O Storage e os cabeçalhos private, no-store permanecem inalterados. O processamento consome CPU e não reduz a transferência do Storage para o servidor.
