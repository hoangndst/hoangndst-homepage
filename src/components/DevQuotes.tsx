export default function DevQuotes({ quote }: { quote: { text: string; author: string } }) {
  return (
    <blockquote className="border-primary/60 border-l pl-4">
      <p className="text-foreground text-pretty text-base leading-7">“{quote.text}”</p>
      <footer className="text-muted-foreground mt-3 text-xs">{quote.author}</footer>
    </blockquote>
  )
}
