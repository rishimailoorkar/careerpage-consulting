/** Line drawing of Bengaluru with the central dome and colonnade of Vidhana Soudha. */
export default function Bengaluru() {
  return <svg viewBox="0 0 1100 280" className="city-art block w-full" aria-hidden="true" fill="white" stroke="#1766d2" strokeWidth="1.6" strokeLinejoin="round">
    <circle cx="730" cy="147" r="137" fill="#e4efff" stroke="none"/>
    <g stroke="#a8c9f7" fill="#f5faff">
      {[15,70,125,190,242,310,415,755,820,890,945,1005].map((x,i)=>{
        const y = [195,142,178,88,155,120,160,135,167,110,74,168][i];
        return <g key={x} transform={'translate('+x+' '+y+')'}>
          <path d="M0 200V0H54L69 10V200M54 0V200"/>
          {Array.from({length: Math.floor((240-y)/10)},(_,j)=><path key={j} d={'M7 '+(12+j*10)+'h40'}/>)}
        </g>;
      })}
    </g>
    <path d="M275 270V186H825V270Z M270 186h560v-7H270Z"/>
    {Array.from({length:29},(_,i)=><path key={i} transform={'translate('+(282+i*18)+' 0)'} d="M0 263v-27a5 5 0 0 1 10 0v27z M0 215v-17a5 5 0 0 1 10 0v17z" fill="#d6eaff"/>)}
    <path d="M270 220h560v6H270z"/>
    {[320,550,780].map(x=><g key={x} transform={x===550?'translate(550 20)':'translate('+x+' 101) scale(.62)'}>
      <path d="M-45 130V80H45V130M-50 80H50V73H-50Z M-42 73C-42 34 -12 36 0 13C12 36 42 34 42 73Z"/>
      <path d="M0 13V0 M-26 73Q-26 41 0 13Q26 41 26 73 M0 13V73" fill="none"/>
      {[-32,-16,0,16,32].map(p=><path key={p} transform={'translate('+p+' 0)'} d="M-5 115V94a5 5 0 0 1 10 0v21z" fill="#d6eaff"/>)}
      <path d="M-62 124H62V133H-62Z M-53 133H53V255H-53Z"/>
    </g>)}
    <path d="M425 264V160H675V264Z M415 160L550 123L685 160V169H415Z M442 155L550 130L658 155Z"/>
    {Array.from({length:12},(_,i)=><path key={i} transform={'translate('+(440+i*20)+' 0)'} d="M-7 169H7V175H4V250H7V257H-7V250H-4V175H-7Z" fill="#e4efff"/>)}
    <path d="M417 257H683V263H417Z M409 263H691V269H409Z M401 269H699V275H401Z"/>
    {[46,116,179,252,354,746,843,922,995,1050].map((x,i)=><g key={x} transform={'translate('+x+' 275) scale('+(0.75+i%3*.22)+')'}>
      <path d="M0-24C-58-9 -55-56 -32-57C-32-91 25-98 32-61C65-55 51-10 0-24Z" fill={i%2?'#cfe4ff':'#edf6ff'}/>
      <path d="M0 0V-62 M0-32L-22-51 M0-41L17-56" fill="none"/>
    </g>)}
    <path d="M0 275H1100 M445 51q10-1 15 7q6-9 16-9 M819 58q7-1 11 5q5-7 12-7 M845 37q7-1 11 5q5-7 12-7" fill="none"/>
  </svg>;
}
