'use client'

import {
  CheckIcon,
  CopyIcon,
  CaretDownIcon,
  LinkIcon,
  ShareNetworkIcon,
} from '@phosphor-icons/react'
import { useState } from 'react'
import {
  ClaudeIcon,
  CursorIcon,
  GrokIcon,
  MarkdownIcon,
  OpenAIIcon,
} from '@/components/blog/brand-icons'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

type ShareMenuProps = {
  title: string
  url: string
  rawUrl: string
}

async function copyText(value: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value)
    return
  }

  const textarea = document.createElement('textarea')
  textarea.value = value
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  document.execCommand('copy')
  textarea.remove()
}

export default function ShareMenu({ title, url, rawUrl }: ShareMenuProps) {
  const [copied, setCopied] = useState(false)

  const markCopied = () => {
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  const copyLink = async () => {
    try {
      await copyText(url)
      markCopied()
    } catch {
      setCopied(false)
    }
  }

  const copyPage = async () => {
    try {
      const response = await fetch(rawUrl)
      if (!response.ok) throw new Error('Unable to fetch Markdown')
      await copyText(await response.text())
      markCopied()
    } catch {
      setCopied(false)
    }
  }

  const share = async () => {
    if (navigator.share) {
      await navigator.share({ title, url }).catch(() => {})
      return
    }
    await copyLink()
  }

  const aiPrompt = `Read ${url}, I want to ask questions about it.`

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        <Button
          className="min-h-11 gap-1.5"
          onClick={() => void copyPage()}
          size="sm"
          type="button"
          variant="outline"
        >
          {copied ? <CheckIcon weight="bold" /> : <CopyIcon />}
          <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy page'}</span>
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                aria-label="More article actions"
                className="min-h-11 min-w-11 border-l-0"
                size="icon-sm"
                type="button"
                variant="outline"
              />
            }
          >
            <CaretDownIcon aria-hidden="true" weight="bold" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52 p-1">
            <DropdownMenuItem className="min-h-11" onClick={() => void copyLink()}>
              <LinkIcon aria-hidden="true" />
              {copied ? 'Copied link' : 'Copy link'}
            </DropdownMenuItem>
            <DropdownMenuItem
              className="min-h-11"
              render={<a href={rawUrl} rel="noreferrer" target="_blank" />}
            >
              <MarkdownIcon className="size-4" />
              View as Markdown
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="min-h-11"
              render={
                <a
                  href={`https://chatgpt.com/?hints=search&q=${encodeURIComponent(aiPrompt)}`}
                  rel="noreferrer"
                  target="_blank"
                />
              }
            >
              <OpenAIIcon className="size-4" />
              Open in ChatGPT
            </DropdownMenuItem>
            <DropdownMenuItem
              className="min-h-11"
              render={
                <a
                  href={`https://claude.ai/new?q=${encodeURIComponent(aiPrompt)}`}
                  rel="noreferrer"
                  target="_blank"
                />
              }
            >
              <ClaudeIcon className="size-4" />
              Open in Claude
            </DropdownMenuItem>
            <DropdownMenuItem
              className="min-h-11"
              render={
                <a
                  href={`https://cursor.com/link/prompt?text=${encodeURIComponent(aiPrompt)}`}
                  rel="noreferrer"
                  target="_blank"
                />
              }
            >
              <CursorIcon className="size-4" />
              Open in Cursor
            </DropdownMenuItem>
            <DropdownMenuItem
              className="min-h-11"
              render={
                <a
                  href={`https://grok.com/?q=${encodeURIComponent(aiPrompt)}`}
                  rel="noreferrer"
                  target="_blank"
                />
              }
            >
              <GrokIcon className="size-4" />
              Open in Grok
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <Button
        aria-label="Share article"
        className="min-h-11 min-w-11"
        onClick={() => void share()}
        size="icon-sm"
        type="button"
        variant="ghost"
      >
        <ShareNetworkIcon aria-hidden="true" />
      </Button>
    </div>
  )
}
