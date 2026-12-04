console.log("Signup frontend javascript file");

$(function () {
  // Rasm tanlanganda oldindan ko'rsatish
  $("#member-image").on("change", function () {
    const file = this.files[0];
    if (!file) return;

    const validImageType = ["image/jpg", "image/jpeg", "image/png"];
    if (!validImageType.includes(file.type)) {
      alert("Only JPG and PNG images are allowed.");
      this.value = "";
      return;
    }

    $("#signup-droplet").hide();
    $("#signup-preview").attr("src", URL.createObjectURL(file)).show();
    $("#signup-file-name").text(file.name);
  });
});

function validateSignupForm() {
  const memberNick = $(".member-nick").val(),
    memberPhone = $(".member-phone").val(),
    memberPassword = $(".member-password").val(),
    confirmPassword = $(".confirm-password").val();

  if (!memberNick || !memberPhone || !memberPassword || !confirmPassword) {
    alert("Fill in nick, phone and both password fields.");
    return false;
  }
  if (memberPassword !== confirmPassword) {
    alert("The passwords don't match.");
    return false;
  }
  if (!$(".member-image").get(0).files[0]) {
    alert("Add a shop image.");
    return false;
  }
  return true;
}
