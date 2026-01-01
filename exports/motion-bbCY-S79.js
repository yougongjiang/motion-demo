const Animation = ({ item }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durationInFrames = item.duration * fps;

  // 计算剩余时间（秒）
  const timeLeft = Math.max(0, item.duration - frame / fps);
  
  // 将剩余时间格式化为字符串
  const minutes = Math.floor(timeLeft / 60);
  const seconds = Math.floor(timeLeft % 60);
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  // 动画缩放效果
  const scale = interpolate(frame, [0, durationInFrames], [0.5, 1], { extrapolateRight: 'clamp' });
  const opacity = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: 'black', justifyContent: 'center', alignItems: 'center', display: 'flex' }}>
      <div style={{
        fontSize: 50,
        fontWeight: 'bold',
        color: 'white',
        transform: `scale(${scale})`,
        opacity: opacity
      }}>
        {formattedTime}
      </div>
    </AbsoluteFill>
  );
};
