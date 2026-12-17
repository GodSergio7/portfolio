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
//     collaboration?: true si no es un proyecto propio,
//     size?: 'large' | 'wide' | 'small' (tamaño en la rejilla; por defecto 'small')
//   }
//
// - Con image: null se muestra el hueco «Captura próximamente».
// - Si repo o demo es null, ese botón no se muestra.
// - Con collaboration: true la tarjeta lleva la marca «Colaboración» y las
//   tecnologías se rotulan como «Stack del proyecto» (no son propias).
// - size en escritorio (rejilla de 4 columnas): 'large' ocupa 2 columnas x 2
//   filas, 'wide' 2 columnas x 1 fila y 'small' 1 columna. En tablet, 'large' y
//   'wide' ocupan el ancho completo. En el carrusel móvil no se tiene en cuenta.
// ============================================================

export const projects = [
  {
    id: 'projekt-republic',
    title: 'Projekt Republic',
    description:
      'Sistema operativo para empresas: proyectos, tareas, tiempo, CRM y finanzas en un solo sitio. Superviso el frontend desarrollado con IA y reviso cada cambio antes de que llegue a producción.',
    tech: ['Next.js', 'TypeScript', 'FastAPI', 'MySQL', 'Redis'],
    image: '/proyectos/projekt-republic.webp',
    repo: null, // repositorio privado de la empresa
    demo: 'https://projektrepublic.com/',
    collaboration: true,
    size: 'large',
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
    size: 'small',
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
    size: 'small',
  },
  {
    id: 'edurails',
    title: 'EduRails',
    description:
      'Plataforma de formación online con catálogo público de cursos. Superviso el frontend desarrollado con IA, pruebo los flujos de alumno y corrijo los errores que aparecen.',
    tech: ['Next.js', 'TypeScript', 'FastAPI', 'MySQL', 'Redis'],
    image: '/proyectos/edurails.webp',
    repo: null, // sin repositorio público
    demo: 'https://edurails.com/',
    collaboration: true,
    size: 'wide',
  },
]
