import Image from 'next/image'
import mark from './icon.svg'
export default function Mascot() {
  return <Image className="mascot" src={mark} unoptimized width={38} height={38} alt="" />
}
