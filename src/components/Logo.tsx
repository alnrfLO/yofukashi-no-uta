interface LogoProps {
    size?: number
    className?: string
}

// Emblème du wiki : la lune, la ville la nuit et une ombre qui vole
export default function Logo({ size = 28, className }: LogoProps) {
    return <img src="/emblem.svg" width={size} height={size} alt="" className={className} aria-hidden="true" />
}
