import type { CSSProperties } from 'react'
import { Poppins } from 'next/font/google'

import { getFactoryState } from '@/design/factory/get-factory-state'
import { editableRootStyle } from '@/editable/layouts/design-contract'

// Self-hosted at build time: the site CSP blocks remote stylesheets and fonts.
const poppins = Poppins({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  variable: '--font-poppins',
  display: 'swap',
})

export type EditableBodyProps = {
  dataSiteShell: string
  dataMotionPack: string
  className: string
  style: CSSProperties
}

export function getEditableBodyProps(): EditableBodyProps {
  const { recipe, brandPack } = getFactoryState()

  return {
    dataSiteShell: recipe.homeLayout,
    dataMotionPack: recipe.motionPack,
    className: `${brandPack.bodyClassName} ${brandPack.fontClassName} ${brandPack.paletteClassName} ${poppins.variable}`,
    style: editableRootStyle,
  }
}
