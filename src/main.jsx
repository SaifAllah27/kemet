import './styles/identity.css'
import {TripProvider} from './trip/Trip'
import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/manrope/index.css'
import '@fontsource-variable/fraunces/index.css'
import './styles/tokens.css'
import './styles/base.css'
import App from './App'
import {LocaleProvider} from './i18n/Locale'

createRoot(document.getElementById('root')).render(
  <React.StrictMode><BrowserRouter><LocaleProvider><TripProvider><App /></TripProvider></LocaleProvider></BrowserRouter></React.StrictMode>
)
