import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import rawSubjects from "../../server/data/materias.json";
import rawActivities from "../../server/data/atividades.json";
import notices from "../../server/data/avisos.json";

let name: string;
const activities = rawActivities.map((a) => ({
  ...a,
  materia: rawSubjects.find((m) => m.id === a.materiaId),
  anexo: a.anexo
    ? { nome: a.anexo.nome, url: `/api/atividades/${a.id}/anexo` }
    : null,
}));
beforeEach(() => {
  name = "Ana Oliveira";
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string) => {
      const url = new URL(input, "http://localhost");
      let data: unknown;
      if (url.pathname === "/api/me")
        data = {
          id: "ana",
          nome: name,
          turma: "8º ano · Turma A",
          materiaIds: rawSubjects.map((m) => m.id),
        };
      else if (url.pathname === "/api/materias") data = rawSubjects;
      else if (url.pathname.endsWith("/anexo"))
        return new Response("%PDF-1.4 demo", {
          headers: { "Content-Type": "application/pdf" },
        });
      else if (url.pathname === "/api/atividades")
        data = activities.filter(
          (a) =>
            !url.searchParams.get("materiaId") ||
            a.materiaId === url.searchParams.get("materiaId"),
        );
      else if (url.pathname.startsWith("/api/atividades/"))
        data = activities.find((a) => a.id === url.pathname.split("/").pop());
      else if (url.pathname === "/api/avisos")
        data = notices.filter(
          (n) =>
            url.searchParams.get("categoria") === "Todos" ||
            n.categoria === url.searchParams.get("categoria"),
        );
      else if (url.pathname === "/api/notas")
        data = rawSubjects.map((m) => ({
          materia: m,
          usuarioId: "ana",
          bimestre: Number(url.searchParams.get("bimestre")),
          nota:
            url.searchParams.get("bimestre") === "4"
              ? null
              : Number(url.searchParams.get("bimestre")) + 6,
        }));
      return new Response(JSON.stringify(data), {
        headers: { "Content-Type": "application/json" },
      });
    }),
  );
});
function mount(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}
describe("Fluxos do portal", () => {
  it("Entrar → Agenda → 16/10 → frações → download; calendário e lista usam o mesmo registro", async () => {
    const user = userEvent.setup();
    mount();
    await user.click(screen.getByRole("link", { name: /^Entrar/ }));
    await screen.findByRole("heading", { name: "Olá, Ana!" });
    await user.click(screen.getByRole("link", { name: "Agenda" }));
    await user.click(
      await screen.findByRole("button", { name: "16/10/2026, 1 atividade" }),
    );
    await user.click(
      screen.getByRole("link", { name: /Exercícios de frações/ }),
    );
    await screen.findByRole("heading", { name: "Exercícios de frações" });
    expect(screen.getByText("Bruno Fontes")).toBeInTheDocument();
    expect(screen.getByText("16/10/2026")).toBeInTheDocument();
    const create = vi.fn(() => "blob:demo");
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: create,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: vi.fn(),
    });
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    await user.click(screen.getByRole("button", { name: "Baixar PDF" }));
    await waitFor(() => expect(click).toHaveBeenCalledOnce());
    expect(create).toHaveBeenCalledOnce();
    await user.click(
      screen.getByRole("link", { name: "Atividades de Matemática" }),
    );
    expect(
      await screen.findByRole("link", { name: /Exercícios de frações/ }),
    ).toBeInTheDocument();
  });
  it("filtra os avisos em todas as categorias e restaura Todos", async () => {
    const user = userEvent.setup();
    mount("/avisos");
    expect(await screen.findAllByRole("article")).toHaveLength(6);
    expect(screen.getByText("Urgente")).toBeInTheDocument();
    for (const category of [
      "Geral",
      "Acadêmicos",
      "Eventos",
      "Reuniões",
      "Todos",
    ]) {
      await user.click(screen.getByRole("button", { name: category }));
      const expected = notices.filter(
        (n) => category === "Todos" || n.categoria === category,
      );
      await waitFor(() =>
        expect(screen.getAllByRole("article")).toHaveLength(expected.length),
      );
      for (const n of expected)
        expect(
          screen.getByRole("heading", { name: n.titulo }),
        ).toBeInTheDocument();
    }
  });
  it("troca os quatro bimestres e exibe notas ausentes", async () => {
    const user = userEvent.setup();
    mount("/notas");
    expect(await screen.findAllByText("7,0")).toHaveLength(8);
    await user.selectOptions(screen.getByLabelText("Bimestre"), "2");
    expect(await screen.findAllByText("8,0")).toHaveLength(8);
    await user.selectOptions(screen.getByLabelText("Bimestre"), "3");
    expect(await screen.findAllByText("9,0")).toHaveLength(8);
    await user.selectOptions(screen.getByLabelText("Bimestre"), "4");
    expect(await screen.findAllByText("Nota ainda não lançada")).toHaveLength(
      8,
    );
  });
  it("navega meses e mostra dia vazio", async () => {
    const user = userEvent.setup();
    mount("/agenda");
    await user.click(
      await screen.findByRole("button", { name: "Próximo mês" }),
    );
    expect(
      screen.getByRole("heading", { name: "novembro 2026" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Nenhuma atividade para este período/),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Mês anterior" }));
    expect(
      screen.getByRole("heading", { name: "outubro 2026" }),
    ).toBeInTheDocument();
  });
  it("recarrega o perfil alterado e reutiliza a saudação nas sete telas internas", async () => {
    const user = userEvent.setup();
    const original = mount("/inicio");
    await screen.findByRole("heading", { name: "Olá, Ana!" });
    original.unmount();
    name = "Mariana Costa";
    mount("/inicio");
    await screen.findByRole("heading", { name: "Olá, Mariana!" });
    for (const section of [
      "Avisos",
      "Agenda",
      "Atividades",
      "Notas",
      "Início",
    ]) {
      await user.click(screen.getByRole("link", { name: section }));
      expect(screen.getAllByText("Olá, Mariana!").length).toBeGreaterThan(0);
      expect(screen.queryByText("Olá, Ana!")).not.toBeInTheDocument();
    }
    await user.click(screen.getByRole("link", { name: "Atividades" }));
    await user.click(
      await screen.findByRole("link", { name: /Matemática Bruno/ }),
    );
    expect(screen.getByText("Olá, Mariana!")).toBeInTheDocument();
    await user.click(
      await screen.findByRole("link", { name: /Exercícios de frações/ }),
    );
    await screen.findByRole("heading", { name: "Exercícios de frações" });
    expect(screen.getByText("Olá, Mariana!")).toBeInTheDocument();
  });
  it("exibe falha de API e permite tentar novamente", async () => {
    const user = userEvent.setup();
    vi.mocked(fetch).mockRejectedValueOnce(new Error("API indisponível"));
    mount("/inicio");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "API indisponível",
    );
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(
      await screen.findByRole("heading", { name: "Olá, Ana!" }),
    ).toBeInTheDocument();
  });
});
