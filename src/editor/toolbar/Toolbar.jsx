export function Toolbar({className='', as:Tag='div', children, ...p}){
  return <Tag className={('bar '+className).trim()} {...p}>{children}</Tag>;
}

export function ToolbarGroup({className='', children, ...p}){
  return <span className={('fmt '+className).trim()} {...p}>{children}</span>;
}

export function ToolbarButton({tooltip, active=false, disabled=false, onClick, onMouseDown, children, className='', type='button', ...p}){
  return <button
    type={type}
    className={('ib'+(active?' on':'')+(className?' '+className:'')).trim()}
    title={tooltip}
    aria-label={tooltip}
    aria-pressed={active}
    disabled={disabled}
    onMouseDown={e=>{ e.preventDefault(); onMouseDown?.(e); }}
    onClick={onClick}
    {...p}
  >{children}</button>;
}

export function ToolbarSeparator({className='', ...p}){
  return <span className={('vsep '+className).trim()} aria-hidden="true" {...p}/>;
}
