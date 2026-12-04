// Данные встроенной LaTeX-шпаргалки. Отдельно от latexEditorSupport, чтобы панель
// подсказок не тянула CodeMirror в основной бандл.
export type LatexGuideItem = {
  previewTex: string;
  code: string;
  snippet: string;
  caption: string;
  displayBlock?: boolean;
};

export type LatexGuideSection = {
  id: string;
  title: string;
  items: LatexGuideItem[];
};

export const LATEX_GUIDE_SECTIONS: LatexGuideSection[] = [
  {
    id: 'basics',
    title: 'Основы',
    items: [
      {previewTex: 'x^2 + y_i', code: '$x^2 + y_i$', snippet: '$${1:x}^2 + ${2:y_i}$', caption: 'Встроенная формула, степень и индекс'},
      {previewTex: 'E = mc^2', code: '$$E = mc^2$$', snippet: '$$\n${1}\n$$', caption: 'Вынесенная формула по центру', displayBlock: true},
      {previewTex: 'x_{n+1}^{2k}', code: 'x_{n+1}^{2k}', snippet: '${1:x}_{${2:n+1}}^{${3:2k}}', caption: 'Группировка в фигурные скобки {}'},
      {previewTex: '\\left(\\frac{a}{b}\\right)', code: '\\left(\\frac{a}{b}\\right)', snippet: '\\left(${1}\\right)', caption: 'Скобки по высоте содержимого'},
      {previewTex: '\\text{при } n \\ge 1', code: '\\text{при } n \\ge 1', snippet: '\\text{${1}}', caption: 'Обычный текст внутри формулы'},
    ],
  },
  {
    id: 'fractions',
    title: 'Дроби и корни',
    items: [
      {previewTex: '\\dfrac{a+b}{c+d}', code: '\\frac{a+b}{c+d}', snippet: '\\frac{${1}}{${2}}', caption: 'Дробь'},
      {previewTex: '\\sqrt{x^2+1}', code: '\\sqrt{x^2+1}', snippet: '\\sqrt{${1}}', caption: 'Квадратный корень'},
      {previewTex: '\\sqrt[n]{x}', code: '\\sqrt[n]{x}', snippet: '\\sqrt[${1:n}]{${2:x}}', caption: 'Корень n-й степени'},
      {previewTex: '\\binom{n}{k}', code: '\\binom{n}{k}', snippet: '\\binom{${1:n}}{${2:k}}', caption: 'Биномиальный коэффициент'},
      {previewTex: '\\left|x\\right|,\\ \\left\\|v\\right\\|', code: '\\left\\|v\\right\\|', snippet: '\\left\\|${1:v}\\right\\|', caption: 'Модуль и норма вектора'},
    ],
  },
  {
    id: 'analysis',
    title: 'Анализ',
    items: [
      {previewTex: '\\sum_{i=1}^{n} a_i', code: '\\sum_{i=1}^{n} a_i', snippet: '\\sum_{${1:i=1}}^{${2:n}} ${3}', caption: 'Сумма'},
      {previewTex: '\\prod_{i=1}^{n} a_i', code: '\\prod_{i=1}^{n} a_i', snippet: '\\prod_{${1:i=1}}^{${2:n}} ${3}', caption: 'Произведение'},
      {previewTex: '\\int_{a}^{b} f(x)\\,dx', code: '\\int_{a}^{b} f(x)\\,dx', snippet: '\\int_{${1:a}}^{${2:b}} ${3} \\, d${4:x}', caption: 'Определённый интеграл'},
      {previewTex: '\\lim_{x \\to 0} \\dfrac{\\sin x}{x}', code: '\\lim_{x \\to 0}', snippet: '\\lim_{${1:x \\to 0}} ${2}', caption: 'Предел'},
      {previewTex: '\\dfrac{\\partial f}{\\partial x}', code: '\\frac{\\partial f}{\\partial x}', snippet: '\\frac{\\partial ${1:f}}{\\partial ${2:x}}', caption: 'Частная производная и ∇'},
    ],
  },
  {
    id: 'matrices',
    title: 'Матрицы и системы',
    items: [
      {
        previewTex: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}',
        code: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}',
        snippet: '\\begin{pmatrix}\n\t${1} & ${2} \\\\\n\t${3} & ${4}\n\\end{pmatrix}',
        caption: 'Матрица в круглых скобках (pmat)',
        displayBlock: true,
      },
      {
        previewTex: '\\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}',
        code: '\\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}',
        snippet: '\\begin{bmatrix}\n\t${1} & ${2} \\\\\n\t${3} & ${4}\n\\end{bmatrix}',
        caption: 'Матрица в квадратных скобках (bmat)',
        displayBlock: true,
      },
      {
        previewTex: '\\begin{cases} x, & x \\ge 0 \\\\ -x, & x < 0 \\end{cases}',
        code: '\\begin{cases} x, & x \\ge 0 \\\\ -x, & x < 0 \\end{cases}',
        snippet: '\\begin{cases}\n\t${1}, & ${2} \\\\\n\t${3}, & ${4}\n\\end{cases}',
        caption: 'Система / кусочная функция (cases)',
        displayBlock: true,
      },
      {
        previewTex: '\\begin{aligned} a &= b + c \\\\ &= d \\end{aligned}',
        code: '\\begin{aligned} a &= b + c \\\\ &= d \\end{aligned}',
        snippet: '\\begin{aligned}\n\t${1} &= ${2} \\\\\n\t&= ${3}\n\\end{aligned}',
        caption: 'Цепочка равенств по = (align)',
        displayBlock: true,
      },
    ],
  },
  {
    id: 'symbols',
    title: 'Символы и множества',
    items: [
      {previewTex: '\\mathbb{R},\\ \\mathbb{N},\\ \\mathbb{Z},\\ \\mathbb{E},\\ \\mathbb{P}', code: '\\mathbb{R}, \\mathbb{E}, \\mathbb{P}', snippet: '\\mathbb{${1:R}}', caption: 'Числовые множества и матожидание'},
      {previewTex: '\\forall\\ \\exists\\ \\in\\ \\notin\\ \\subset\\ \\subseteq', code: '\\forall x \\in A, \\exists y', snippet: '\\forall ${1:x} \\in ${2:A}', caption: 'Кванторы и принадлежность'},
      {previewTex: '\\le\\ \\ge\\ \\neq\\ \\approx\\ \\equiv\\ \\sim', code: '\\le, \\ge, \\neq, \\approx, \\equiv', snippet: '\\le ', caption: 'Сравнения и эквивалентность'},
      {previewTex: '\\to\\ \\mapsto\\ \\implies\\ \\iff', code: '\\to, \\mapsto, \\implies, \\iff', snippet: '\\implies ', caption: 'Стрелки и следования'},
      {previewTex: '\\alpha, \\beta, \\gamma, \\delta, \\varepsilon, \\lambda, \\sigma, \\varphi, \\omega', code: '\\alpha, \\varepsilon, \\lambda, \\sigma', snippet: '\\alpha', caption: 'Греческие буквы'},
    ],
  },
  {
    id: 'shortcuts',
    title: 'Сокращения VSCode',
    items: [
      {previewTex: '\\alpha, \\beta, \\lambda, \\sigma, \\varphi', code: '@a, @b, @l, @s, @f', snippet: '\\alpha', caption: 'LaTeX Workshop: @ + буква → греческая'},
      {previewTex: '\\Delta, \\Sigma, \\Omega', code: '@D, @S, @O', snippet: '\\Delta', caption: 'Заглавная буква → заглавная греческая'},
      {previewTex: '\\dfrac{a}{b},\\ \\sqrt{x},\\ \\infty,\\ \\partial', code: '@/, @2, @8, @6', snippet: '\\frac{${1}}{${2}}', caption: 'Быстрые символы LaTeX Workshop'},
      {previewTex: '\\left(x\\right),\\ \\left[x\\right],\\ \\left|x\\right|', code: '@(, @[, @{, @|', snippet: '\\left(${1}\\right)', caption: 'Масштабируемые скобки'},
      {previewTex: '\\mathbb{R},\\ \\mathbb{E},\\ \\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}', code: 'RR, EE, PP, pmat, cases, align', snippet: '\\mathbb{R}', caption: 'Короткие префиксы внутри $...$'},
    ],
  },
];
