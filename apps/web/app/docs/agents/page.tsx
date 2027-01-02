import { skillCommand } from '../../Copy'
import { DocsCode } from '../DocsExamples'
import { pageMetadata } from '../../seo'

export const metadata = pageMetadata('/docs/agents')

export default function Agents() {
  return (
    <>
      <h1>AI agents</h1>
      <p>
        Help your coding assistant find the right icon and check its import against the version in your
        app. The house icon is <code>HomeIcon</code>. Importing <code>Home</code> fails.
      </p>
      <h2>Install the skill</h2>
      <p>
        One command sets up both Codex and Claude Code for this project.
      </p>
      <DocsCode label="Skill install command" code={skillCommand} plain />
      <p>Run in your project root. Install <code>@heyicons/react</code> separately.</p>
      <p>
        This copies the skill into both project folders and writes <code>skills-lock.json</code>. Review
        any local edits before running the command again to update. Start a new session after
        installation.
      </p>
      <h2>Manual setup</h2>
      <p>
        You can also{' '}
        <a href="/SKILL.md" download>
          download the skill
        </a>{' '}
        and save it in just one folder.
      </p>
      <ul>
        <li>
          Codex uses <code>.agents/skills/heyicons/SKILL.md</code>. Invoke it with <code>$heyicons</code>
          .
        </li>
        <li>
          Claude Code uses <code>.claude/skills/heyicons/SKILL.md</code>. Invoke it with{' '}
          <code>/heyicons</code>.
        </li>
      </ul>
      <h2>Try a prompt in Codex</h2>
      <DocsCode label="Codex prompt" plain code="$heyicons Add a Home link. Check the installed exports first. Show Line when inactive and Solid when active. Run the project typecheck." />
      <p>Both styles should use the same exported name. An alias lets you render them together.</p>
      <DocsCode
        label="Line and Solid imports"
        code={`import { HomeIcon } from '@heyicons/react'
import { HomeIcon as ActiveHomeIcon } from '@heyicons/react/solid'`}
      />
      <h2>Check an import</h2>
      <p>
        Run this in your React app to see matching exports. Change the package path to check another
        style.
      </p>
      <DocsCode
        label="Check exports command"
        plain
        code={`node --input-type=module -e "import * as icons from '@heyicons/react'; console.log(Object.keys(icons).filter(name => name.includes('Home')))"`}
      />
      <h2>Catalog and reference</h2>
      <p>
        Share <a href="/llms.txt">llms.txt</a> or the <a href="/icons.json">JSON catalog</a> with your
        agent. Search keywords such as <code>house</code>, then pair the returned name with the style’s
        import path. If versions differ, trust the installed exports.
      </p>
    </>
  )
}
