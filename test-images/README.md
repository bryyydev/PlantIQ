# Test images

One leaf image per class for 12 of the model's 38 classes. They were used to validate
the model and the app's preprocessing (12/12 correct). The file name is the expected
label.

Source: PlantVillage dataset (Hughes & Salathé, 2016),
https://github.com/spMohanty/PlantVillage-Dataset (raw/color).

To test on a phone, copy them to the device and pick them with **Upload from gallery**:

    adb push test-images/. /sdcard/Pictures/PlantIQ/
