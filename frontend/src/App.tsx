import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  Link,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useParams,
} from "react-router-dom";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  Atom,
  Bell,
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileText,
  FlaskConical,
  Globe2,
  GraduationCap,
  Home,
  Languages,
  Landmark,
  Leaf,
  LogOut,
  Megaphone,
  RefreshCw,
  Sparkles,
  Calculator,
  Clock3,
  Users,
} from "lucide-react";
import { formatDate, useApi } from "./api";
import type { Activity, Grade, Notice, Subject, User } from "./types";

const nav = [
  { to: "/inicio", label: "Início", icon: Home },
  { to: "/avisos", label: "Avisos", icon: Megaphone },
  { to: "/agenda", label: "Agenda", icon: CalendarDays },
  { to: "/atividades", label: "Atividades", icon: ClipboardList },
  { to: "/notas", label: "Notas", icon: ChartNoAxesCombined },
];
const icons = {
  calculator: Calculator,
  globe: Globe2,
  landmark: Landmark,
  languages: Languages,
  leaf: Leaf,
  atom: Atom,
  book: BookOpen,
  flask: FlaskConical,
};
const UserContext = createContext<User | null>(null);
const firstName = (user: User) => user.nome.trim().split(/\s+/)[0];
function Brand({ large = false }: { large?: boolean }) {
  return (
    <div className={`brand ${large ? "brand-large" : ""}`}>
      <span className="brand-symbol">
        <BookOpen strokeWidth={1.8} />
      </span>
      <span>
        <strong>ECO</strong>
        <small>Educação · Conexão · Organização</small>
      </span>
    </div>
  );
}
function SubjectIcon({ subject }: { subject: Subject }) {
  const Icon = icons[subject.icone as keyof typeof icons] ?? BookOpen;
  return (
    <span className={`icon-box ${subject.cor}`}>
      <Icon aria-hidden="true" />
    </span>
  );
}
function Feedback({ error, retry }: { error?: string; retry?: () => void }) {
  return (
    <div className="feedback" role={error ? "alert" : "status"}>
      {error ? (
        <>
          <span className="icon-box orange">
            <Bell />
          </span>
          <h2>Ops, algo não carregou.</h2>
          <p>{error}</p>
          <button className="button" onClick={retry}>
            <RefreshCw size={17} /> Tentar novamente
          </button>
        </>
      ) : (
        <>
          <span className="spinner" /> Carregando seu portal…
        </>
      )}
    </div>
  );
}
function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="empty">
      <span className="icon-box green">
        <Check />
      </span>
      <h3>Tudo tranquilo por aqui</h3>
      <p>{children}</p>
    </div>
  );
}
function PageTitle({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </div>
  );
}
function Welcome() {
  return (
    <div className="welcome">
      <header>
        <Brand />
        <span className="welcome-label">PORTAL DO ESTUDANTE</span>
      </header>
      <main className="welcome-content">
        <div>
          <span className="pill">
            <Sparkles size={15} /> Mais conexão. Mais descobertas.
          </span>
          <h1>
            Seu dia escolar
            <br />
            em um <em>só lugar.</em>
          </h1>
          <p>
            Acesse suas atividades, agenda, notas e avisos de forma simples e
            rápida. Mais organização para você ir mais longe.
          </p>
          <Link className="button enter" to="/inicio">
            Entrar <ArrowRight size={20} />
          </Link>
          <span className="welcome-note">
            <GraduationCap size={17} /> Um espaço feito para aprender e crescer.
          </span>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="art-orbit" />
          <div className="art-card art-calendar">
            <CalendarDays size={25} />
            <span>Seu próximo passo</span>
            <strong>Aprender algo novo.</strong>
            <div className="mini-days">S T Q Q S</div>
            <div className="mini-dots">
              <i>12</i>
              <i>13</i>
              <i className="selected">14</i>
              <i>15</i>
              <i>16</i>
            </div>
          </div>
          <div className="art-book">
            <BookOpen strokeWidth={1.2} />
            <span>
              Um mundo de
              <br />
              possibilidades.
            </span>
          </div>
          <div className="art-card art-check">
            <span className="icon-box green">
              <Check />
            </span>
            <div>
              <strong>Organização em dia</strong>
              <small>Mais tempo para descobrir.</small>
            </div>
          </div>
          <span className="art-spark">✳</span>
          <span className="art-star">✦</span>
        </div>
      </main>
      <footer>
        Juntos por uma educação melhor!{" "}
        <span>ECO · Educação, Conexão e Organização</span>
      </footer>
    </div>
  );
}
function Layout() {
  const { data: user, error, retry } = useApi<User>("/me");
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `ECO — ${nav.find((n) => location.pathname.startsWith(n.to))?.label ?? "Portal escolar"}`;
  }, [location.pathname]);
  if (!user)
    return (
      <div className="entry-loading">
        <Brand />
        <Feedback error={error} retry={retry} />
        <Link to="/">Voltar às boas-vindas</Link>
      </div>
    );
  return (
    <UserContext.Provider value={user}>
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      <div className="app-shell">
        <aside className="sidebar">
          <Link to="/inicio" aria-label="ECO — Início">
            <Brand />
          </Link>
          <span className="nav-caption">SEU ESPAÇO</span>
          <nav aria-label="Navegação principal">
            {nav.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to}>
                <Icon size={21} />
                <span>{label}</span>
                <ChevronRight className="nav-chevron" size={15} />
              </NavLink>
            ))}
          </nav>
          <div className="sidebar-bottom">
            <div className="school-message">
              <span className="icon-box green">
                <GraduationCap />
              </span>
              <strong>Aprender conecta.</strong>
              <p>
                Um passo de cada vez,
                <br />
                um futuro de possibilidades.
              </p>
            </div>
            <Link to="/">
              <LogOut size={18} /> Sair do portal
            </Link>
          </div>
        </aside>
        <div className="workspace">
          <header className="topbar">
            <div>
              <span className="topbar-greeting">Olá, {firstName(user)}!</span>
              <span className="topbar-caption">Que bom ter você por aqui.</span>
            </div>
            <div className="profile">
              <span className="school-year">
                ANO LETIVO <strong>2026</strong>
              </span>
              <span className="avatar" aria-hidden="true">
                {firstName(user).slice(0, 1)}
              </span>
              <div>
                <strong>{user.nome}</strong>
                <small>{user.turma}</small>
              </div>
            </div>
          </header>
          <main id="conteudo" tabIndex={-1}>
            <Outlet />
          </main>
          <footer className="app-footer">
            <span>
              <Leaf size={14} /> Juntos por uma educação melhor!
            </span>
            <span>ECO · Portal escolar</span>
          </footer>
        </div>
      </div>
    </UserContext.Provider>
  );
}
function HomePage() {
  const user = useContext(UserContext)!;
  return (
    <>
      <PageTitle
        eyebrow="SEU DIA COMEÇA AQUI"
        title={`Olá, ${firstName(user)}!`}
        description="Que bom te ver aqui! Vamos organizar suas próximas descobertas?"
      />
      <section className="home-banner">
        <div>
          <span className="pill">APRENDER É UMA JORNADA</span>
          <h2>
            Um pouco de organização.
            <br />
            Muitas possibilidades.
          </h2>
          <p>Tudo o que você precisa para acompanhar sua vida escolar.</p>
          <Link to="/agenda">
            Confira sua agenda <ArrowRight size={18} />
          </Link>
        </div>
        <div className="banner-art" aria-hidden="true">
          <BookOpen />
          <span>✦</span>
          <i>✳</i>
        </div>
      </section>
      <div className="section-heading">
        <h2>O que vamos fazer hoje?</h2>
        <span>Seu portal, sempre por perto</span>
      </div>
      <div className="quick-grid">
        {nav.slice(1).map(({ to, label, icon: Icon }, i) => (
          <Link className="quick-card" to={to} key={to}>
            <span
              className={`icon-box ${["orange", "green", "blue", "purple"][i]}`}
            >
              <Icon />
            </span>
            <h3>{label}</h3>
            <p>
              {
                [
                  "Fique por dentro dos comunicados da escola.",
                  "Acompanhe suas datas e próximos compromissos.",
                  "Encontre as tarefas de cada matéria.",
                  "Veja suas conquistas em cada bimestre.",
                ][i]
              }
            </p>
            <span className="card-action">
              {
                [
                  "Ver comunicados",
                  "Ver calendário",
                  "Ver tarefas",
                  "Ver desempenho",
                ][i]
              }
              <ArrowRight size={17} />
            </span>
          </Link>
        ))}
      </div>
      <div className="home-tip">
        <span className="icon-box green">
          <Sparkles />
        </span>
        <p>
          <strong>Pequenos hábitos, grandes conquistas.</strong>
          <br />
          Reserve um momento para conferir sua agenda e planejar os estudos da
          semana.
        </p>
      </div>
    </>
  );
}
function ActivityRows({ activities }: { activities: Activity[] }) {
  return (
    <div className="activity-list">
      {activities.length ? (
        activities.map((a) => (
          <Link
            to={`/atividades/detalhes/${a.id}`}
            className="activity-row"
            key={a.id}
          >
            <SubjectIcon subject={a.materia} />
            <div>
              <span className="subject-label">{a.materia.nome}</span>
              <h3>{a.titulo}</h3>
              <small>Prazo: {formatDate(a.prazo)}</small>
            </div>
            <span
              className={`type-tag ${a.tipo === "Prova" ? "orange" : "green"}`}
            >
              {a.tipo}
            </span>
            <ChevronRight size={18} />
          </Link>
        ))
      ) : (
        <Empty>
          Nenhuma atividade para este período. Aproveite para colocar a leitura
          em dia.
        </Empty>
      )}
    </div>
  );
}
function Agenda() {
  const { data, error, retry } = useApi<Activity[]>("/atividades");
  const [month, setMonth] = useState(new Date(2026, 9, 1));
  const [selected, setSelected] = useState("2026-10-14");
  const dateKey = (day: number) =>
    `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const shiftMonth = (amount: number) => {
    const next = new Date(month.getFullYear(), month.getMonth() + amount, 1);
    setMonth(next);
    setSelected(
      `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-01`,
    );
  };
  if (!data) return <Feedback error={error} retry={retry} />;
  return (
    <>
      <PageTitle
        eyebrow="UM DIA DE CADA VEZ"
        title="Calendário e atividades"
        description="Organize seus estudos e não perca nenhuma data importante."
      />
      <div className="agenda-layout">
        <section className="panel calendar">
          <div className="calendar-heading">
            <h2>
              {month
                .toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
                .replace(" de ", " ")}
            </h2>
            <div>
              <button
                className="icon-button"
                aria-label="Mês anterior"
                onClick={() => shiftMonth(-1)}
              >
                <ChevronLeft size={20} />
              </button>
              <button
                className="icon-button"
                aria-label="Próximo mês"
                onClick={() => shiftMonth(1)}
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
          <div className="calendar-grid">
            {["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"].map((d) => (
              <span className="weekday" key={d}>
                {d}
              </span>
            ))}
            {Array.from({ length: month.getDay() }, (_, i) => (
              <span key={`blank-${i}`} />
            ))}
            {Array.from(
              {
                length: new Date(
                  month.getFullYear(),
                  month.getMonth() + 1,
                  0,
                ).getDate(),
              },
              (_, i) => {
                const key = dateKey(i + 1);
                const count = data.filter((a) => a.prazo === key).length;
                return (
                  <button
                    key={key}
                    className={`calendar-day ${selected === key ? "selected" : ""} ${count ? "has-activity" : ""}`}
                    onClick={() => setSelected(key)}
                    aria-pressed={selected === key}
                    aria-label={`${formatDate(key)}${count ? `, ${count} atividade${count > 1 ? "s" : ""}` : ""}`}
                  >
                    <span>{i + 1}</span>
                    {count > 0 && <i />}
                  </button>
                );
              },
            )}
          </div>
          <div className="calendar-legend">
            <i /> Dia com atividade{" "}
            <span>Selecione um dia para ver os detalhes</span>
          </div>
        </section>
        <section className="day-panel">
          <span className="eyebrow">NA SUA AGENDA</span>
          <h2>Atividades do dia</h2>
          <span className="selected-date">
            <CalendarDays size={17} />
            {formatDate(selected)}
          </span>
          <ActivityRows activities={data.filter((a) => a.prazo === selected)} />
          <p className="agenda-note">
            <Clock3 size={16} /> As datas indicam o prazo de cada atividade.
          </p>
        </section>
      </div>
    </>
  );
}
function Subjects() {
  const subjects = useApi<Subject[]>("/materias");
  const activities = useApi<Activity[]>("/atividades");
  if (!subjects.data || !activities.data)
    return (
      <Feedback
        error={subjects.error ?? activities.error}
        retry={() => {
          subjects.retry();
          activities.retry();
        }}
      />
    );
  return (
    <>
      <PageTitle
        eyebrow="CONHECIMENTO EM MOVIMENTO"
        title="Atividades"
        description="Cada matéria, uma nova descoberta. Escolha por onde começar."
      />
      <div className="section-heading">
        <h2>Suas matérias</h2>
        <span>{subjects.data.length} matérias para explorar</span>
      </div>
      <div className="subjects-grid">
        {subjects.data.map((m) => {
          const count = activities.data!.filter(
            (a) => a.materiaId === m.id,
          ).length;
          return (
            <Link
              to={`/atividades/materia/${m.id}`}
              className="subject-card"
              key={m.id}
            >
              <SubjectIcon subject={m} />
              <h2>{m.nome}</h2>
              <p>{m.professor}</p>
              <div>
                <span>
                  {count} {count === 1 ? "atividade" : "atividades"}
                </span>
                <ArrowRight size={19} />
              </div>
            </Link>
          );
        })}
      </div>
      {!subjects.data.length && (
        <Empty>Nenhuma matéria vinculada ao seu perfil.</Empty>
      )}
    </>
  );
}
function SubjectActivities() {
  const { id } = useParams();
  const subjects = useApi<Subject[]>("/materias");
  const activities = useApi<Activity[]>(
    `/atividades?materiaId=${encodeURIComponent(id ?? "")}`,
  );
  if (!subjects.data || !activities.data)
    return (
      <Feedback
        error={subjects.error ?? activities.error}
        retry={() => {
          subjects.retry();
          activities.retry();
        }}
      />
    );
  const subject = subjects.data.find((m) => m.id === id);
  return (
    <>
      <Link className="back-link" to="/atividades">
        <ArrowLeft size={17} /> Todas as matérias
      </Link>
      {subject ? (
        <>
          <PageTitle
            eyebrow="SUAS ATIVIDADES"
            title={subject.nome}
            description={`Professor(a): ${subject.professor}`}
          />
          <section className="panel subject-activities">
            <ActivityRows activities={activities.data} />
          </section>
        </>
      ) : (
        <Empty>Matéria não encontrada.</Empty>
      )}
    </>
  );
}
function ActivityDetail() {
  const { id } = useParams();
  const {
    data: a,
    error,
    retry,
  } = useApi<Activity>(`/atividades/${encodeURIComponent(id ?? "")}`);
  const [downloadState, setDownloadState] = useState<
    "idle" | "loading" | "error" | "done"
  >("idle");
  if (!a)
    return (
      <>
        <Link className="back-link" to="/atividades">
          <ArrowLeft size={17} /> Voltar às atividades
        </Link>
        <Feedback error={error} retry={retry} />
      </>
    );
  async function download() {
    if (!a?.anexo) return;
    setDownloadState("loading");
    try {
      const res = await fetch(a.anexo.url);
      if (!res.ok) throw new Error("Falha no download");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = a.anexo.nome;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setDownloadState("done");
    } catch {
      setDownloadState("error");
    }
  }
  return (
    <>
      <Link className="back-link" to={`/atividades/materia/${a.materiaId}`}>
        <ArrowLeft size={17} /> Atividades de {a.materia.nome}
      </Link>
      <PageTitle
        eyebrow="HORA DE APRENDER"
        title="Detalhes da atividade"
        description="Tudo o que você precisa para realizar sua atividade."
      />
      <article className="panel detail">
        <div className="detail-heading">
          <SubjectIcon subject={a.materia} />
          <div>
            <span className="subject-label">{a.materia.nome}</span>
            <h2>{a.titulo}</h2>
          </div>
          <span className="type-tag green">{a.tipo}</span>
        </div>
        <div className="detail-meta">
          <span>
            <Users size={16} /> Professor(a):{" "}
            <strong>{a.materia.professor}</strong>
          </span>
          <span>
            <CalendarDays size={16} /> Publicado: {formatDate(a.publicacao)}
          </span>
        </div>
        <div className="deadline">
          <Clock3 size={20} />
          <div>
            <small>Prazo de entrega</small>
            <strong>{formatDate(a.prazo)}</strong>
          </div>
          <span>Organize-se para entregar no prazo.</span>
        </div>
        <section>
          <h3>Descrição</h3>
          <p>{a.descricao}</p>
        </section>
        <section>
          <h3>Instruções</h3>
          <ol>
            {a.instrucoes.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ol>
        </section>
        <section>
          <h3>Material de apoio</h3>
          {a.anexo ? (
            <>
              <div className="attachment">
                <span className="icon-box orange">
                  <FileText />
                </span>
                <div>
                  <strong>{a.anexo.nome}</strong>
                  <small>Documento PDF · Material da atividade</small>
                </div>
                <button
                  className="button button-soft"
                  onClick={download}
                  disabled={downloadState === "loading"}
                >
                  <ArrowDownToLine size={18} />
                  {downloadState === "loading" ? "Baixando…" : "Baixar PDF"}
                </button>
              </div>
              <p
                role="status"
                className={
                  downloadState === "error" ? "error-text" : "download-status"
                }
              >
                {downloadState === "error"
                  ? "Não foi possível baixar o PDF. Tente novamente."
                  : downloadState === "done"
                    ? "Download iniciado. Confira seus arquivos baixados."
                    : ""}
              </p>
            </>
          ) : (
            <p>Nenhum anexo para esta atividade.</p>
          )}
        </section>
      </article>
    </>
  );
}
function Notices() {
  const [category, setCategory] = useState("Todos");
  const { data, error, retry } = useApi<Notice[]>(
    `/avisos?categoria=${encodeURIComponent(category)}`,
  );
  return (
    <>
      <PageTitle
        eyebrow="NOSSA ESCOLA EM CONEXÃO"
        title="Avisos"
        description="Fique por dentro de tudo o que acontece na escola."
      />
      <div className="filter-bar" role="group" aria-label="Filtrar avisos">
        {["Todos", "Geral", "Acadêmicos", "Eventos", "Reuniões"].map((c) => (
          <button
            key={c}
            aria-pressed={c === category}
            className={c === category ? "active" : ""}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>
      {!data ? (
        <Feedback error={error} retry={retry} />
      ) : (
        <>
          <div className="section-heading">
            <h2>Mural de comunicados</h2>
            <span aria-live="polite">
              {data.length} {data.length === 1 ? "comunicado" : "comunicados"}
            </span>
          </div>
          <div className="notices-grid">
            {data.map((n) => (
              <article
                className={`notice-card ${n.urgente ? "urgent" : ""}`}
                key={n.id}
              >
                <div className="notice-top">
                  <span
                    className={`type-tag ${n.categoria === "Eventos" ? "green" : n.categoria === "Acadêmicos" ? "blue" : "purple"}`}
                  >
                    {n.categoria}
                  </span>
                  {n.urgente && (
                    <span className="urgent-badge">
                      <Bell size={12} /> Urgente
                    </span>
                  )}
                </div>
                <h2>{n.titulo}</h2>
                <p>{n.texto}</p>
                <div className="notice-date">
                  <CalendarDays size={14} />
                  {formatDate(n.data)}
                  <span>Equipe ECO</span>
                </div>
              </article>
            ))}
          </div>
          {!data.length && <Empty>Nenhum comunicado nesta categoria.</Empty>}
        </>
      )}
    </>
  );
}
function Grades() {
  const [term, setTerm] = useState("1");
  const { data, error, retry } = useApi<Grade[]>(`/notas?bimestre=${term}`);
  return (
    <>
      <PageTitle
        eyebrow="CADA CONQUISTA CONTA"
        title="Detalhes das Notas"
        description="Acompanhe seu aprendizado ao longo do ano."
      >
        <label className="term-label">
          Período letivo
          <select
            aria-label="Bimestre"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          >
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>
                {n}º bimestre
              </option>
            ))}
          </select>
        </label>
      </PageTitle>
      {!data ? (
        <Feedback error={error} retry={retry} />
      ) : (
        <section className="panel grades-panel">
          <div className="grades-heading">
            <h2>Seu desempenho</h2>
            <span className="type-tag green">{term}º bimestre · 2026</span>
          </div>
          <div className="grades-table">
            <table>
              <thead>
                <tr>
                  <th scope="col">Matéria</th>
                  <th scope="col">Professor(a)</th>
                  <th scope="col">Nota</th>
                </tr>
              </thead>
              <tbody>
                {data.map((g) => (
                  <tr key={g.materia.id}>
                    <th scope="row">
                      <div>
                        <SubjectIcon subject={g.materia} />
                        {g.materia.nome}
                      </div>
                    </th>
                    <td>{g.materia.professor}</td>
                    <td>
                      {g.nota === null ? (
                        <span className="missing-grade">
                          Nota ainda não lançada
                        </span>
                      ) : (
                        <span className="grade-value">
                          {g.nota.toLocaleString("pt-BR", {
                            minimumFractionDigits: 1,
                          })}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!data.length && (
            <Empty>Nenhuma matéria para exibir neste perfil.</Empty>
          )}
          <p className="grade-note">
            <BookOpen size={17} /> Cada resultado é uma oportunidade de
            aprender. Continue construindo seu caminho!
          </p>
        </section>
      )}
    </>
  );
}
function NotFound() {
  return (
    <div className="feedback">
      <h1>Página não encontrada</h1>
      <p>Vamos voltar ao seu portal?</p>
      <Link className="button" to="/inicio">
        Ir para o início
      </Link>
    </div>
  );
}
export function App() {
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route element={<Layout />}>
        <Route path="/inicio" element={<HomePage />} />
        <Route path="/agenda" element={<Agenda />} />
        <Route path="/atividades" element={<Subjects />} />
        <Route path="/atividades/materia/:id" element={<SubjectActivities />} />
        <Route path="/atividades/detalhes/:id" element={<ActivityDetail />} />
        <Route path="/avisos" element={<Notices />} />
        <Route path="/notas" element={<Grades />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
