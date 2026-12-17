import StaggeredMenu from '../ui/StaggeredMenu/StaggeredMenu'
import { navIds, navItems } from '../../data/navigation'
import { profile } from '../../data/profile'
import { useActiveSection } from '../../hooks/useActiveSection'

// Enlaces del panel: todas las secciones, en el orden de navigation.js
const menuItems = navItems.map((item) => ({ label: item.label, href: `#${item.id}` }))

// Bloque inferior del panel: email (se copia), redes y CV
const menuSocials = [
  // Copia la dirección: `mailto:` no hace nada sin una app de correo configurada
  {
    label: 'Email',
    copy: profile.email,
    copiedLabel: 'Email copiado',
    ariaLabel: `Copiar el email ${profile.email}`,
    track: { evento: 'copiar_email', ubicacion: 'menu' },
  },
  ...profile.social.map((link) => ({
    label: link.label,
    href: link.url,
    ariaLabel: `${link.label} (se abre en una pestaña nueva)`,
    track: { evento: 'abrir_red_social', red: link.id, ubicacion: 'menu' },
  })),
  {
    label: 'CV',
    href: profile.cv,
    ariaLabel: 'CV en PDF (se abre en una pestaña nueva)',
    track: { evento: 'ver_cv', ubicacion: 'menu' },
  },
]

export default function Navbar() {
  const activeId = useActiveSection(navIds)

  return (
    <StaggeredMenu
      logo={
        <span className="brand-mark" aria-hidden="true">
          SV<span className="brand-dot">.</span>
        </span>
      }
      logoLabel={`${profile.name}, ir al inicio`}
      items={menuItems}
      socials={menuSocials}
      socialsTitle="Contacto y redes"
      cta={{ label: 'Contacto', href: '#contacto' }}
      activeHref={`#${activeId}`}
    />
  )
}
