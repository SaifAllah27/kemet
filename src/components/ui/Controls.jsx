import { Link } from 'react-router-dom'

export function Action({ to, children }) {
  return <Link className="action" to={to}>{children}
    <svg width="22" height="20" viewBox="0 0 22 20" aria-hidden="true">
      <path d="M1 10h19m-7-7 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.5"/>
    </svg>
  </Link>
}

export function Button(props) {
  return <button type="button" {...props} />
}
