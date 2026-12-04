console.log("Users frontend javascript file");

$(function () {
  $(".member-status").on("change", function (e) {
    const id = e.target.id;
    const select = $(`#${id}.member-status`);
    const memberStatus = select.val();

    axios
      .post("/admin/user/edit", { _id: id, memberStatus: memberStatus })
      .then((response) => {
        const result = response.data;
        if (result.data) {
          select.attr("data-status", memberStatus).blur();
        } else alert("Couldn't update the user. Try again.");
      })
      .catch((err) => {
        console.log(err);
        alert("Couldn't update the user. Try again.");
      });
  });
});
