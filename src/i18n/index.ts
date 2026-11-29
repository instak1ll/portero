// Motor de idiomas de Portero. Sin dependencias: diccionarios planos, claves
// tipadas y deteccion del idioma del sistema con respaldo en ingles.
import { es, type Clave } from './es'
import { en } from './en'
import { zhCN } from './zh-CN'
import { fr } from './fr'
import { de } from './de'
import { it } from './it'
import { pt } from './pt'
import { ru } from './ru'
import { ja } from './ja'
import { ko } from './ko'
import { ar } from './ar'
import { hi } from './hi'

export type Idioma = 'es' | 'en' | 'zh-CN' | 'fr' | 'de' | 'it' | 'pt' | 'ru' | 'ja' | 'ko' | 'ar' | 'hi'

export type Traductor = (clave: Clave, params?: Record<string, string | number>) => string

export const DICCIONARIOS: Record<Idioma, Record<Clave, string>> = {
  es,
  en,
  'zh-CN': zhCN,
  fr,
  de,
  it,
  pt,
  ru,
  ja,
  ko,
  ar,
  hi
}

export interface InfoIdioma {
  codigo: Idioma
  nombre: string
}

// Nombre nativo de cada idioma, para que el selector se entienda sin traducir.
export const IDIOMAS: InfoIdioma[] = [
  { codigo: 'es', nombre: 'Español' },
  { codigo: 'en', nombre: 'English' },
  { codigo: 'zh-CN', nombre: '简体中文' },
  { codigo: 'fr', nombre: 'Français' },
  { codigo: 'de', nombre: 'Deutsch' },
  { codigo: 'it', nombre: 'Italiano' },
  { codigo: 'pt', nombre: 'Português' },
  { codigo: 'ru', nombre: 'Русский' },
  { codigo: 'ja', nombre: '日本語' },
  { codigo: 'ko', nombre: '한국어' },
  { codigo: 'ar', nombre: 'العربية' },
  { codigo: 'hi', nombre: 'हिन्दी' }
]

const IDIOMAS_RTL = new Set<string>(['ar', 'he', 'fa', 'ur'])

const MAPA_BASE: Record<string, Idioma> = {
  es: 'es',
  en: 'en',
  zh: 'zh-CN',
  fr: 'fr',
  de: 'de',
  it: 'it',
  pt: 'pt',
  ru: 'ru',
  ja: 'ja',
  ko: 'ko',
  ar: 'ar',
  hi: 'hi'
}

// Acepta "es-ES", "en_US", "zh-Hans-CN", "pt-BR"... y devuelve una de nuestras
// lenguas, o null si no la tenemos.
export function normalizarIdioma(codigo?: string | null): Idioma | null {
  if (!codigo) return null
  const limpio = String(codigo).trim().toLowerCase().replace(/_/g, '-')
  if (!limpio) return null
  const base = limpio.split('-')[0]
  return MAPA_BASE[base] ?? null
}

function resolverSistema(sistema?: string | string[] | null): Idioma | null {
  const lista = Array.isArray(sistema) ? sistema : sistema ? [sistema] : []
  for (const codigo of lista) {
    const idioma = normalizarIdioma(codigo)
    if (idioma) return idioma
  }
  return null
}

export function resolverIdioma(preferido?: string | null, sistema?: string | string[] | null): Idioma {
  if (preferido && preferido !== 'sistema') {
    return normalizarIdioma(preferido) ?? resolverSistema(sistema) ?? 'en'
  }
  return resolverSistema(sistema) ?? 'en'
}

export function esRtl(idioma: Idioma): boolean {
  return IDIOMAS_RTL.has(idioma)
}

export function infoDeIdioma(codigo: Idioma): InfoIdioma {
  return IDIOMAS.find((info) => info.codigo === codigo) ?? IDIOMAS[1]
}

export function nombreDeIdioma(codigo?: string | null): string {
  const idioma = normalizarIdioma(codigo)
  return idioma ? infoDeIdioma(idioma).nombre : String(codigo || '')
}

export function crearTraductor(idioma: Idioma): Traductor {
  const diccionario = DICCIONARIOS[idioma] ?? en
  return (clave, params) => {
    const base = diccionario[clave] ?? en[clave] ?? es[clave] ?? clave
    if (!params) return base
    return base.replace(/\{(\w+)\}/g, (_, nombre: string) => {
      const valor = params[nombre]
      return valor === undefined ? `{${nombre}}` : String(valor)
    })
  }
}

export type { Clave }
