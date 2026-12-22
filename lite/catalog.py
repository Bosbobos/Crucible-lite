"""Опубликованные материалы из образа. Читаются в память один раз при старте API."""
import random
from datetime import datetime, timezone
from pathlib import Path
import yaml


def read(path):
    return yaml.load(path.read_text(), yaml.CSafeLoader)


topics = {}
for file in sorted(Path('/topics').glob('*/metadata.yaml')):
    meta = read(file)
    # Сайд-квесты в Lite не входят, у остальных тем должен быть полный конспект.
    if meta['id'].startswith('sq-') or not file.with_name('theory.md').exists():
        continue
    topics[meta['id']] = dict(id=meta['id'], title=meta['title'], role=meta.get('role'),
                              skill_ids=meta.get('skill_ids', []), prerequisites=meta.get('prerequisites', []),
                              provenance=dict(kind=meta.get('provenance', {}).get('kind')), materials={'theory': True})

cards = {}
for file in sorted(Path('/problems').glob('*.yaml')):
    card = read(file)
    # Числовые ответы, выбор варианта и код требуют автоматической проверки, её в Lite нет.
    if (card['pool'] == 'train' and card['status'] == 'published' and card['topic_id'] in topics
            and card.get('answer_format') in (None, 'proof')):
        cards[card['id']] = card


def problem(key):
    card = cards[key]
    fields = ('id', 'title', 'topic_id', 'level', 'pool', 'section', 'primary_skill_id', 'parts', 'statement')
    return dict({k: card[k] for k in fields}, skill_title=card.get('skill_title') or topics[card['topic_id']]['title'],
                hint_count=len(card['hints']), content_release_id='lite', materials={'theory': True}, slot_kind='new')


def listing():
    """Список без условий: условие одной задачи запрашивается отдельно."""
    problems = [{k: v for k, v in problem(key).items() if k != 'statement'} for key in cards]
    return dict(content_release_id='lite', topics=list(topics.values()), problems=problems)


def theory(topic):
    return dict(topics[topic], content_release_id='lite', text=Path('/topics', topic, 'theory.md').read_text())


def today(student):
    midnight = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    eligible = [key for key, card in cards.items() if card.get('daily_eligible', True)]
    order = random.Random(student + str(midnight.date())).sample(eligible, 4)
    return dict(catalog_available=True, settings=dict(timezone='UTC', revision=1),
                plan=dict(id=str(midnight.date()), generated_at=midnight.isoformat(), revision=1,
                          items=[problem(k) for k in order[:3]], preview_new=[problem(order[3])]))
