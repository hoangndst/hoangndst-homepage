import { Button } from '@/components/ui/button'

export default function GitHubSponsor() {
  return (
    <div className="flex items-center justify-center">
      <Button
        variant="outline"
        size="sm"
        render={
          <a
            href="https://github.com/sponsors/hoangndst"
            target="_blank"
            rel="noopener noreferrer"
          />
        }
      >
        <img
          src="/icons/github-sponsors-mono.svg"
          alt="GitHub Sponsors"
          className="h-4 w-4 dark:invert"
        />
        <span>Sponsor</span>
      </Button>
    </div>
  )
}
