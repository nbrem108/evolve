import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {title:'EVOLVE — Make the answers compete.',description:'Explore competing solutions to a difficult decision. Challenge assumptions, compare tradeoffs, and leave with a practical next test.',icons:{icon:'/favicon.svg'}};
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en" className="dark"><body>{children}</body></html> }
