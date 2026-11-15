jQuery(function ($) {
  // Text Sequence Animation STARTS HERE

  function advanceFrame() {
    const $sequence = $(this);
    const $currentFrame = $sequence.children(".is-visible");
    const $nextFrame = $currentFrame.next();

    if ($nextFrame.length === 0) {
      clearInterval($sequence.data("intervalId"));
      return;
    }

    $currentFrame.removeClass("is-visible");
    $nextFrame.addClass("is-visible");
  }

  $(".text-sequence").each(function () {
    const $sequence = $(this);
    const delayMs = parseInt($sequence.data("delay-ms"), 10) || 2000;
    $sequence.on("advanceFrame", advanceFrame);

    const intervalId = setInterval(function () {
      $sequence.trigger("advanceFrame");
    }, delayMs);

    $sequence.data("intervalId", intervalId);
  });

  // Text Sequence Animation ENDS HERE
});