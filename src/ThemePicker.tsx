import { Check } from 'lucide-react'
import { themes, themeStyle, type ThemeId } from './theme'
import './ThemePicker.css'

export default function ThemePicker({ value, onChange, saveError, onClose }: { value: ThemeId; onChange: (id: ThemeId) => void; saveError: boolean; onClose: () => void }) {
  return <>
    <h2 id="modal-title">界面风格</h2>
    <p className="modal-description" id="theme-description">点击预览，立即切换。主题只调整显示效果，不修改方案数据。</p>
    <fieldset className="theme-options" aria-describedby="theme-description">
      <legend className="visually-hidden">选择主题</legend>
      {themes.map(theme => <label className="theme-option" key={theme.id}>
        <input type="radio" name="theme" value={theme.id} checked={value === theme.id} onChange={() => onChange(theme.id)} aria-label={theme.name} />
        <span className="theme-card">
          <span className="theme-preview" style={themeStyle(theme.id)} data-preview-theme={theme.id} aria-hidden="true">
            <span className="preview-header"><i /><i /><i /></span>
            <span className="preview-body"><span className="preview-sidebar"><i /><i /><i /></span>
              <svg viewBox="0 0 180 100"><path d="M 23 12 H 156 V 88 H 23 Z M 108 12 V 46 M 108 67 V 88" fill="var(--floor)" stroke="var(--wall)" strokeWidth="4" />
                <path d="M 109 46 A 21 21 0 0 1 130 67 H 109" fill="none" stroke="var(--door)" />
                <rect x="34" y="23" width="20" height="43" rx="3" fill="var(--object-base)" stroke="var(--object-line)" /><rect x="69" y="34" width="22" height="28" rx="2" fill="var(--door-fill)" stroke="var(--object-line)" />
                <rect x="119" y="20" width="26" height="19" fill="var(--object-base)" stroke="var(--object-line)" /><path d="M 23 4 H 156 M 23 1 V 7 M 156 1 V 7" stroke="var(--accent)" />
              </svg>
            </span>
          </span>
          <span className="theme-caption"><strong>{theme.name}</strong><span className="theme-selected" aria-hidden="true">{value === theme.id && <Check size={14} />}</span><small>{theme.description}</small></span>
        </span>
      </label>)}
    </fieldset>
    <div className="theme-footer"><p role="status">{saveError ? '当前已切换，浏览器未能保存偏好。' : '选择后自动记住，下次打开继续使用。'}</p><button className="primary-button" onClick={onClose}>完成</button></div>
  </>
}
