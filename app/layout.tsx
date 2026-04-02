import { Geist, Geist_Mono, DM_Sans } from "next/font/google"
import { Toaster } from "@/components/ui/sonner"
import { ReduxProvider } from "@/lib/redux/provider"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils";
import { RemoveExtensionAttributes } from '../components/remove-extension-attributes'

const dmSans = DM_Sans({ subsets: [ 'latin' ], variable: '--font-sans' })

const fontMono = Geist_Mono({
  subsets: [ "latin" ],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={ cn("antialiased", fontMono.variable, "font-sans", dmSans.variable) }
    >
      <body suppressHydrationWarning>
        <RemoveExtensionAttributes />
        <ReduxProvider>
          <TooltipProvider>
            <ThemeProvider>{ children }</ThemeProvider>
          </TooltipProvider>
        </ReduxProvider>
        <Toaster />
      </body>
    </html>
  )
}
