"""Опубликованные карточки проекта. Состав плана постоянен в пределах дня."""
import random
from datetime import datetime, timezone
from pathlib import Path
import yaml

cards = {}
topics = {}
for number in (1, 3, 4, 5):
    card = yaml.safe_load(Path(f'/problems/P-{number:03}.yaml').read_text())
    assert card['pool'] == 'train' and card['status'] == 'published'
    topic = card['topic_id']
    meta = yaml.safe_load(Path('/topics', topic, 'metadata.yaml').read_text())
    topics[topic] = dict(id=topic, title=meta['title'], section=card['section'], materials={'theory': True})
    cards[card['id']] = card


def problem(key):
    card = cards[key]
    fields = ('id', 'title', 'topic_id', 'level', 'pool', 'section', 'primary_skill_id',
              'skill_title', 'parts', 'statement')
    return dict({k: card[k] for k in fields}, hint_count=len(card['hints']),
                content_release_id='lite', materials={'theory': True}, slot_kind='new')


def theory(topic):
    return dict(topics[topic], text=Path('/topics', topic, 'theory.md').read_text())


def today(student):
    midnight = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    order = random.Random(student + str(midnight.date())).sample(list(cards), 4)
    return dict(catalog_available=True, settings=dict(timezone='UTC', revision=1),
                plan=dict(id=str(midnight.date()), generated_at=midnight.isoformat(), revision=1,
                          items=[problem(k) for k in order[:3]], preview_new=[problem(order[3])]))
