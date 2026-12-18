import icons from './fontAwesomeIcons.json'

// Font Awesome Free 5.11.2 by Fonticons, Inc. Icon paths are licensed under CC BY 4.0.
export default function Icon({ name = 'check', family = 'fas', className = '', ...props }) {
  const entry =
    icons[family + ':' + name] ||
    icons['fa:' + name] ||
    icons['fas:' + name] ||
    icons['fab:' + name] ||
    icons['fas:check']
  const [width, height, path] = entry || [512, 512, '']
  const emWidth = Math.ceil((width / height) * 16) / 16 + 'em'

  return (
    <svg
      className={'svg-inline--fa fa-' + name + (className ? ' ' + className : '')}
      viewBox={'0 0 ' + width + ' ' + height}
      width={emWidth}
      height="1em"
      focusable="false"
      aria-hidden="true"
      {...props}
    >
      <path fill="currentColor" d={path} />
    </svg>
  )
}
