const Animation = ({ item }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 小球的初始大小
  const initialSize = Math.min(item.width, item.height) * 0.1;

  // 弹跳动画：使用spring来模拟弹跳效果
  const yOffset = spring({
    frame: frame,
    fps: fps,
    config: {
      damping: 10, // 阻尼
      stiffness: 80, // 刚度
    },
  });

  // 将spring动画的输出范围映射到小球的垂直位置上
  const yPosition = item.height / 2 - initialSize / 2 - yOffset * 50;

  // 限制yPosition的范围，防止小球超出屏幕
  const clampedYPosition = Math.max(0, Math.min(item.height - initialSize, yPosition));

  return (
    <AbsoluteFill style={{ backgroundColor: 'white' }}>
      <div
        style={{
          position: 'absolute',
          left: item.width / 2 - initialSize / 2,
          top: clampedYPosition,
          width: initialSize,
          height: initialSize,
          borderRadius: '50%',
          backgroundColor: 'blue',
        }}
      />
    </AbsoluteFill>
  );
};
