// The character screen's menu: which panels exist, on which side, and in what order.
// Panel ids double as URL anchors (#stats, #quests, …), so links keep working without JavaScript.
export type Side = 'left' | 'right';

export const tabs = [
  { id: 'stats', key: 'stats', side: 'left', icon: 'sword' },
  { id: 'quests', key: 'quests', side: 'left', icon: 'scroll' },
  { id: 'trophies', key: 'trophies', side: 'left', icon: 'trophy' },
  { id: 'inventory', key: 'inventory', side: 'right', icon: 'bag' },
  { id: 'companion', key: 'companion', side: 'right', icon: 'paw' },
  { id: 'side-quests', key: 'sideQuests', side: 'right', icon: 'map' },
  { id: 'recruit', key: 'recruit', side: 'right', icon: 'banner' },
] as const;

export type Tab = (typeof tabs)[number];
export type TabId = Tab['id'];

export function tabsOn(side: Side): Tab[] {
  return tabs.filter((tab) => tab.side === side);
}

export function tab(id: TabId): Tab {
  return tabs.find((t) => t.id === id)!;
}
