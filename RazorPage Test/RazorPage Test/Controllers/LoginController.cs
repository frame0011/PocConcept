using Microsoft.AspNetCore.Mvc;
using RazorPage_Test.Models;
using System.Diagnostics;
using RazorPage_Test.Models.Login;
using System.Xml.Linq;

namespace RazorPage_Test.Controllers
{
    public class LoginController : Controller
    {
        private readonly ILogger<LoginController> _logger;

        public LoginController(ILogger<LoginController> logger)
        {
            _logger = logger;
        }

        public IActionResult Index()
        {
          
            var viewModel = new MultiSelectViewModel();

            viewModel.optionTest1 = new OptionInStance
            {
                OptionGroup = new List<OptionGroup>
            {
                new OptionGroup
                {
                    Value = "1",
                    Name = "Department A",
                    SubOptionsitem = new List<SubOption>
                    {
                        new SubOption { Value = "sub1A", Name = "Team A1" },
                        new SubOption { Value = "sub2A", Name = "Team A2" }
                    }
                },
                new OptionGroup
                {
                    Value = "2",
                    Name = "Department B",
                    SubOptionsitem = new List<SubOption>
                    {
                        new SubOption { Value = "sub1B", Name = "Team B1" },
                        new SubOption { Value = "sub2B", Name = "Team B2" }
                    }
                }
            },
                CustomSubmitUrl = "/Login/SubmitSelectedOptions",
                InstanceId = "optionTest1_" + Guid.NewGuid().ToString("N")
            };
            viewModel.optionTest2 = new OptionInStance
            {
                OptionGroup = new List<OptionGroup>
            {
                new OptionGroup
                {
                    Value = "1",
                    Name = "Department A",
                    SubOptionsitem = new List<SubOption>
                    {
                        new SubOption { Value = "sub1A", Name = "Team A1" },
                        new SubOption { Value = "sub2A", Name = "Team A2" }
                    }
                },
                new OptionGroup
                {
                    Value = "2",
                    Name = "Department B",
                    SubOptionsitem = new List<SubOption>
                    {
                        new SubOption { Value = "sub1B", Name = "Team B1" },
                        new SubOption { Value = "sub2B", Name = "Team B2" }
                    }
                },
                 new OptionGroup
                {
                    Value = "3",    
                    Name = "Department C",
                    SubOptionsitem = new List<SubOption>
                    {
                        new SubOption { Value = "sub1C", Name = "Team C1" },
                        new SubOption { Value = "sub2C", Name = "Team C2" }
                    }
                }
            },
                CustomSubmitUrl = "/Login/SubmitSelectedOptions",
                InstanceId = "optionTest2_" + Guid.NewGuid().ToString("N")
            };
            viewModel.optionTest3 = new DirectSelectInstance
            {
                MainOptions = new List<MainOption> // ใช้ MainOptions ตาม Model ใหม่
                {
                    new MainOption
                    {
                        Value = "1",
                        Name = "Department A",
                        IsSelected = true, // ถูกเลือกเริ่มต้น
                    },
                    new MainOption
                    {
                        Value = "2",
                        Name = "Department B",
                        IsSelected = true, // ถูกเลือกเริ่มต้น
                    },
                    new MainOption
                    {
                        Value = "3",
                        Name = "Department C",
                        IsSelected = true, // ถูกเลือกเริ่มต้น
                    }
                },
                CustomSubmitUrl = "/Login/SubmitSelectedOptions", // URL สำหรับ Submit ข้อมูล Department
                InstanceId = "optionTest3_" + Guid.NewGuid().ToString("N") // สร้าง Instance ID ใหม่
            };

            return View(viewModel); // For Controller


        }

        [HttpPost]
        public IActionResult Index(MultiSelectViewModel model) // รับ ViewModel จากฟอร์ม
        {
            return View(model);
        }

        [HttpPost]

        public IActionResult SubmitSelectedOptions([FromBody] List<string> selectedIds)
        {
            if (selectedIds == null || !selectedIds.Any())
            {
                return BadRequest("ไม่พบ ID ที่เลือก");
            }

            foreach (var id in selectedIds)
            {
                Console.WriteLine($"Received ID: {id}");

            }
            return Ok(new { message = "ได้รับข้อมูล ID ที่เลือกเรียบร้อยแล้ว", count = selectedIds.Count });
        }
    }
}
