import { novaPath } from "@/lib/brand"
import { directions } from "./directions"
import styles from "./disk.module.css"

export function Disk({ index }: { index: number }) {
  const [first, second] = directions[index].name.split(" ")

  return (
    <span className={styles.disk} data-ink={index}>
      <span className={styles.shell}>
        <span className={styles.track} aria-hidden="true">
          <span className={styles.shutter}>
            <svg viewBox="0 0 16 16">
              <path fill="currentColor" d={novaPath} />
            </svg>
          </span>
        </span>
        <span className={styles.label}>
          <span className={styles.serial} aria-hidden="true">
            0{index + 1}
          </span>
          {first} <br />
          {second}
        </span>
        <span className={styles.tabs} aria-hidden="true" />
      </span>
    </span>
  )
}
