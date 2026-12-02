"""Regenera o anexo local. Dependência opcional: pip install reportlab."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4

destination = Path(__file__).parent / 'files' / 'exercicios-fracoes.pdf'
destination.parent.mkdir(exist_ok=True)
c = canvas.Canvas(str(destination), pagesize=A4)
c.setTitle('ECO - Exercícios de frações')
c.setAuthor('ECO - Professor Bruno Fontes')
w, h = A4
c.setFillColor(HexColor('#155e50'))
c.rect(0, h - 140, w, 140, fill=1, stroke=0)
c.setFillColor(HexColor('#ffffff'))
c.setFont('Helvetica-Bold', 25)
c.drawString(45, h - 57, 'ECO')
c.setFont('Helvetica', 11)
c.drawString(45, h - 80, 'Educação, Conexão e Organização')
c.setFont('Helvetica-Bold', 18)
c.drawString(45, h - 116, 'Exercícios de frações')
c.setFillColor(HexColor('#243d37'))
c.setFont('Helvetica', 10)
for i, line in enumerate(['Matemática | Professor: Bruno Fontes', 'Publicado: 10/10/2026 | Entrega: 16/10/2026', 'Nome: _____________________________________ Turma: __________']):
    c.drawString(45, h - 170 - i * 23, line)
c.setFont('Helvetica-Bold', 12)
c.drawString(45, h - 265, 'Orientações')
c.setFont('Helvetica', 10)
for i, line in enumerate(['Resolva no caderno, utilizando caneta azul ou preta.', 'Mostre os cálculos, simplifique os resultados e entregue no prazo.']):
    c.drawString(45, h - 287 - i * 18, line)
questions = ['1. Calcule: 1/2 + 1/4.', '2. Calcule: 3/4 - 1/6.', '3. Multiplique: 2/3 x 3/5.', '4. Divida: 4/5 por 2/3.', '5. Simplifique a fração 18/24.', '6. Ana leu 2/5 de um livro de 150 páginas. Quantas páginas ela leu?']
for i, question in enumerate(questions):
    y = h - 355 - i * 57
    c.setFillColor(HexColor('#243d37'))
    c.setFont('Helvetica', 11)
    c.drawString(45, y, question)
    c.setStrokeColor(HexColor('#dfe8e0'))
    c.line(45, y - 26, w - 45, y - 26)
c.setFillColor(HexColor('#819083'))
c.setFont('Helvetica', 9)
c.drawString(45, 58, 'Material fictício para demonstração do portal ECO. Bons estudos!')
c.drawRightString(w - 45, 35, '1 / 1')
c.save()
print(destination)
