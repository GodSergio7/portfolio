// ============================================================
// Proyectos del portfolio, en el orden en que se muestran.
// ------------------------------------------------------------
// Formato de cada proyecto:
//   {
//     id: string único,
//     title: nombre del proyecto,
//     description: descripción breve (1–2 frases),
//     tech: [tecnologías usadas, 4–5 principales],
//     image: ruta de la captura / null,
//     repo: URL de GitHub / null,
//     demo: URL de la demo / null,
//     collaboration?: true si no es un proyecto propio
//   }
//
// - Con image: null se muestra el hueco «Captura próximamente».
// - Si repo o demo es null, ese botón no se muestra.
// - Con collaboration: true la tarjeta lleva la marca «Colaboración».
// ============================================================

export const projects = [
  {
    id: 'projekt-republic',
    title: 'Projekt Republic',
    description:
      'Sistema operativo para empresas: un escritorio con 23 apps conectadas (proyectos, finanzas, CRM, calendario y documentos), API pública y asistente de IA. Colaboro en su desarrollo en Valfiguer.',
    tech: ['Next.js', 'TypeScript', 'FastAPI', 'MySQL', 'Redis'],
    image: '/proyectos/projekt-republic.webp',
    repo: null, // repositorio privado de la empresa
    demo: 'https://projektrepublic.com/',
    collaboration: true,
  },
  {
    id: 'portfolio',
    title: 'Portfolio',
    description:
      'Portfolio personal desarrollado con React y Vite. Presenta mi perfil, mis proyectos y mi trayectoria.',
    tech: ['React', 'JavaScript', 'Vite', 'Bootstrap'],
    image: '/proyectos/portfolio.webp',
    repo: 'https://github.com/GodSergio7/portfolio',
    demo: 'https://www.sergiovidal.es/',
  },
  {
    id: 'todo-list',
    title: 'To-do List',
    description:
      'Aplicación de lista de tareas con calendario para organizar las tareas pendientes por fecha. En desarrollo.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    image: '/proyectos/todo-list.webp',
    repo: 'https://github.com/GodSergio7/todo-app',
    demo: 'https://todo-app-one-lilac-25.vercel.app/tareas/tareas.html',
  },
  {
    id: 'edurails',
    title: 'EduRails',
    description:
      'Plataforma de formación online para centros de FP, academias y empresas: cursos, itinerarios, exámenes y certificados verificables. Colaboro en su desarrollo en Valfiguer.',
    tech: ['Next.js', 'TypeScript', 'FastAPI', 'MySQL', 'Redis'],
    image: '/proyectos/edurails.webp',
    repo: null, // sin repositorio público
    demo: 'https://edurails.com/',
    collaboration: true,
  },
]
