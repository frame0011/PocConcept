using System;
using System.Collections.Generic;

namespace RazorPage_Test.Models.Login
{
    public class MultiSelectViewModel
    {
      public OptionInStance optionTest1 {  get; set; }
      public OptionInStance optionTest2 { get; set; }

    public DirectSelectInstance optionTest3 { get; set; }


    }
    public class OptionInStance
    {
        public List<OptionGroup> OptionGroup { get; set; }
        public string InstanceId { get; set; } = Guid.NewGuid().ToString("N");
        public string CustomSubmitUrl { get; set; }
    }
    public class OptionGroup
    {
        public string Name { get; set; }
        public string Value { get; set; }
        public List<SubOption> SubOptionsitem { get; set; }
    }
    public class DirectSelectInstance
    {
        public List<MainOption> MainOptions { get; set; } = new List<MainOption>(); // ชื่อ MainOptions เพื่อความชัดเจน
        public string InstanceId { get; set; } = Guid.NewGuid().ToString("N");
        public string CustomSubmitUrl { get; set; }
    }
    public class SubOption
    {
        public string Name { get; set; }
        public string Value { get; set; }
    }
    public class MainOption
    {
        public string Name { get; set; }
        public string Value { get; set; } // ใช้เป็น ID และ Value ของ Main Option
        public bool IsSelected { get; set; } // กำหนดสถานะเริ่มต้นของ Main Option
    }
}