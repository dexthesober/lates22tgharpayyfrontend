export default function AgentAvatar({ agent, size = 'sm' }) {
  if (!agent) return null;
  const sizes = { xs: 'w-5 h-5 text-[8px] rounded-md', sm: 'w-6 h-6 text-[9px] rounded-md', md: 'w-8 h-8 text-xs rounded-lg', lg: 'w-11 h-11 text-base rounded-xl' };
  return (
    <div className={`flex items-center justify-center font-bold text-white flex-shrink-0 ${sizes[size]}`}
      style={{ background: agent.color || '#6366f1' }}>
      {agent.avatar}
    </div>
  );
}
