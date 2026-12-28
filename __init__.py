"""openui-cards: the skill that teaches the agent to write cards. desktop/plugin.js draws them."""

from pathlib import Path


def register(ctx):
    ctx.register_skill("openui-cards", Path(__file__).parent / "skills" / "openui-cards" / "SKILL.md")
