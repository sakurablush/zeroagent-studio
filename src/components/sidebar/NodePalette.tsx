import { motion } from 'framer-motion'

const PALETTE_ITEMS = [
  { type: 'chat', icon: '💬', label: 'Chat', desc: 'Type here to start', badge: '$0' },
  { type: 'agent', icon: '🤖', label: 'Agent', desc: 'AI that reads & writes', badge: '$0' },
  { type: 'tool-file', icon: '📄', label: 'File Reader', desc: 'Pick a file — stays local', badge: '$0' },
  { type: 'tool-scraper', icon: '🌐', label: 'Web Scraper', desc: 'Grab text from a page', badge: '$0' },
  { type: 'tool-speech', icon: '🎤', label: 'Speech', desc: 'Listen or speak aloud', badge: '$0' },
]

export default function NodePalette() {
  const onDragStart = (e: React.DragEvent, type: string) => {
    e.dataTransfer.setData('application/reactflow', type)
    e.dataTransfer.effectAllowed = 'move'
  }

  return (
    <aside className="sidebar palette">
      <h3 className="sidebar-title">Building blocks</h3>
      <p className="palette-intro">All free. Drag onto the canvas, then connect the dots.</p>
      <div className="palette-items">
        {PALETTE_ITEMS.map((item, i) => (
          <motion.div
            key={item.type}
            className="palette-item"
            draggable
            onDragStart={(e) => onDragStart(e as unknown as React.DragEvent, item.type)}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ scale: 1.02, x: 4 }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="palette-icon">{item.icon}</span>
            <div className="palette-info">
              <span className="palette-label">
                {item.label}
                <span className="palette-badge">{item.badge}</span>
              </span>
              <span className="palette-desc">{item.desc}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </aside>
  )
}
