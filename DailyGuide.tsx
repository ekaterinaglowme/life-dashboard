import React from 'react';
import {schedule,lifeDay} from './schedule';

type GuideItem = {id:string; kind:string; title:string; [key:string]:string};
type Props = {
  date:string;
  zone:string;
  items:GuideItem[];
  day:Record<string,string>;
  onField:(key:string,value:string)=>void;
  onOpen:(item:GuideItem)=>void;
  onCreate:(project:string,title:string)=>void;
  onJournal:()=>void;
};

function nextAiStep() {
  try {
    const data = JSON.parse(localStorage.getItem('ai100:v2') || localStorage.getItem('ai100:v1') || 'null');
    if (!Array.isArray(data?.days)) return null;
    for (const lesson of data.days) {
      if (!Array.isArray(lesson.tasks)) continue;
      const record = data.records?.[lesson.id];
      const index = lesson.tasks.findIndex((_:string, i:number) => !record?.checklist?.[i]);
      if (index >= 0) return {title:lesson.title, number:lesson.id, task:lesson.tasks[index]};
    }
    return {title:'Программа пройдена', number:'', task:'Выбери тему для повторения в AI-дашборде.'};
  } catch {
    return null;
  }
}

export function DailyGuide({date,zone,items,day,onField,onOpen,onCreate,onJournal}:Props) {
  const ai = nextAiStep();
  const clock = new Date().toLocaleTimeString('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit'});
  const blocks = schedule(date);
  const current = blocks.find(([start,end])=>start<=clock && clock<end);
  const next = blocks.find(([start])=>start>clock);
  const block = current || next;
  const projects = items.filter(item=>item.kind==='project' && item.status==='В работе');
  const pending = (project:GuideItem)=>items
    .filter(item=>item.kind==='step' && item.project===project.id && !item.done && (!item.date || item.date<=date))
    .sort((a,b)=>(a.date || '9999').localeCompare(b.date || '9999'))[0];
  const bimba = projects.find(project=>project.title==='Bimba Bre');

  return <section className="daily-guide">
    <h2>Гайд на сегодня</h2>
    <p>{!lifeDay(date) ? 'Начинаем 2 декабря. Пока можно подготовить задачи для первого дня.' : block ? <><b>{current?'Сейчас':'Далее'} · {block[0]}–{block[1]}</b><br/>{block[2]}</> : 'Запланированные блоки закончились. Можно записать итог дня.'}</p>
    <div className="guide-grid">
      <article>
        <h3>100 дней AI</h3>
        <p>{ai ? <><small>{ai.number ? 'Шаг '+ai.number+' · ' : ''}{ai.title}</small><br/>{ai.task}</> : 'Открой AI-дашборд в этом браузере, чтобы увидеть следующий шаг программы.'}</p>
        <a href="https://ekaterinaglowme.github.io/100-days-of-ai-html/#Главная">Продолжить в AI-дашборде ↗</a>
      </article>
      {bimba && <article>
        <h3>Bimba Bre</h3>
        {pending(bimba)
          ? <button className="record" onClick={()=>onOpen(pending(bimba)!)}>{pending(bimba)!.title}</button>
          : <p>Выбери одну тему для поста или Reels. На подготовку и публикацию — 20 минут.</p>}
        <label>Тема публикации сегодня
          <input value={day.bimbaTopic||''} onChange={event=>onField('bimbaTopic',event.target.value)}/>
        </label>
        <button onClick={()=>onCreate(bimba.id,day.bimbaTopic ? 'Опубликовать: '+day.bimbaTopic : '')}>Добавить задачу публикации</button>
      </article>}
      {projects.filter(project=>!['100 дней AI','Bimba Bre'].includes(project.title)).map(project=>{
        const task=pending(project);
        return <article key={project.id}><h3>{project.title}</h3>
          {task ? <><button className="record" onClick={()=>onOpen(task)}>{task.title}</button>{task.date&&task.date<date&&<small>Осталось с {task.date}. Дату можно изменить в записи.</small>}</>
            : <><p>{project.title==='Английский' ? 'На занятии выбери одну тему и запиши собственный пример.' : 'Определи один конкретный результат для ближайшего рабочего блока.'}</p><button onClick={()=>onCreate(project.id,'')}>Добавить следующий шаг</button></>}
        </article>;
      })}
    </div>
    <p><small>Гайд обновляется по дате, отметкам задач и данным AI-программы в этом браузере.</small></p>
    <button onClick={onJournal}>Вечером · записать итог</button>
  </section>;
}
