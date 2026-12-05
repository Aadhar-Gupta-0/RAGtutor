# Precalculus 2e, Section 5.2: Unit Circle: Sine and Cosine Functions

Chapter 5: Trigonometric Functions

In this section, you will:
- Find function values for the sine and cosine of 30° or (π/6), 45° or (π/4) and 60° or (π/3).
- Identify the domain and range of sine and cosine functions.
- Use reference angles to evaluate trigonometric functions.

[Figure: The Singapore Flyer was the world’s tallest Ferris wheel, until being overtaken by the High Roller in Las Vegas and the Ain Dubai in Dubai. (credit: “Vibin JK”/Flickr) Photo of a ferris wheel.]

Looking for a thrill? Then consider a ride on the Ain Dubai, the world's tallest Ferris wheel. Located in Dubai, the most populous city and the financial and tourism hub of the United Arab Emirates, the wheel soars to 820 feet, about 1.5 tenths of a mile. Described as an observation wheel, riders enjoy spectacular views of the Burj Khalifa (the world's tallest building) and the Palm Jumeirah (a human-made archipelago home to over 10,000 people and 20 resorts) as they travel from the ground to the peak and down again in a repeating pattern. In this section, we will examine this type of revolving motion around a circle. To do so, we need to define the type of circle first, and then place that circle on a coordinate system. Then we can discuss circular motion in terms of the coordinate pairs.

## Finding Function Values for the Sine and Cosine

To define our trigonometric functions, we begin by drawing a unit circle, a circle centered at the origin with radius 1, as shown in the figure. The angle (in radians) that t intercepts forms an arc of length s. Using the formula s = rt, and knowing that r = 1, we see that for a unit circle, s = t.

Recall that the x- and y-axes divide the coordinate plane into four quarters called quadrants. We label these quadrants to mimic the direction a positive angle would sweep. The four quadrants are labeled I, II, III, and IV.

For any angle t, we can label the intersection of the terminal side and the unit circle as by its coordinates, (x,y). The coordinates x and y will be the outputs of the trigonometric functions f(t) = cos t and f(t) = sin t, respectively. This means x = cos t and y = sin t.

[Figure: Unit circle where the central angle is t
 radians Graph of a circle with angle t, radius of 1, and an arc created by the angle with length s. The terminal side of the angle intersects the circle at the point (x,y).]

**Unit Circle:**

A unit circle has a center at (0,0) and radius 1. In a unit circle, the length of the intercepted arc is equal to the radian measure of the central angle t .

Let (x,y) be the endpoint on the unit circle of an arc of arc length s. The (x,y) coordinates of this point can be described as functions of the angle.

### Defining Sine and Cosine Functions

Now that we have our unit circle labeled, we can learn how the (x,y) coordinates relate to the arc length and angle. The sine function relates a real number t to the y-coordinate of the point where the corresponding angle intercepts the unit circle. More precisely, the sine of an angle t equals the y-value of the endpoint on the unit circle of an arc of length t.
 In the figure, the sine is equal to y. Like all functions, the sine function has an input and an output. Its input is the measure of the angle; its output is the y-coordinate of the corresponding point on the unit circle.

The cosine function of an angle t equals the x-value of the endpoint on the unit circle of an arc of length t. In the figure, the cosine is equal to x.

[Figure: Illustration of an angle t, with terminal side length equal to 1, and an arc created by angle with length t. The terminal side of the angle intersects the circle at the point (x,y), which is equivalent to (cos t, sin t).]

Because it is understood that sine and cosine are functions, we do not always need to write them with parentheses: sin t is the same as sin(t) and cos t
 is the same as cos(t). Likewise, cos^2t is a commonly used shorthand notation for (cos(t))^2. Be aware that many calculators and computers do not recognize the shorthand notation. When in doubt, use the extra parentheses when entering calculations into a calculator or computer.

**Sine and Cosine Functions:**

If t is a real number and a point (x,y) on the unit circle corresponds to an angle of t, then

    cos t = x

    sin t = y

**How To:**

Given a point P (x,y) on the unit circle corresponding to an angle of t, find the sine and cosine.

1. The sine of t is equal to the y-coordinate of point P:sin t = y.
2. The cosine of t is equal to the x-coordinate of point P: cos t = x.

**Example 1.**

*Problem:*

Point P is a point on the unit circle corresponding to an angle of t, as shown in the figure. Find cos(t) and sin (t).

[Figure: Graph of a circle with angle t, radius of 1, and a terminal side that intersects the circle at the point (1/2, square root of 3 over 2).]

*Solution:*

We know that cos t is the x-coordinate of the corresponding point on the unit circle and sin t 
 is the y-coordinate of the corresponding point on the unit circle. So:

    x = cos t = 1/2; y = sin t = sqrt(3)/2

**Try It:**

*Problem:*

A certain angle t corresponds to a point on the unit circle at (− sqrt(2)/2,sqrt(2)/2) as shown in the figure. Find cos t

 and sin t.

[Figure: Graph of a circle with angle t, radius of 1, and a terminal side that intersects the circle at the point (negative square root of 2 over 2, square root of 2 over 2).]

*Solution:*

cos(t) = − sqrt(2)/2,sin(t) = sqrt(2)/2

### Finding Sines and Cosines of Angles on an Axis

For quadrantral angles, the corresponding point on the unit circle falls on the x- or y-axis. In that case, we can easily calculate cosine and sine from the values of x and y.

**Example 2.**

*Problem:*

Find cos(90°) and sin (90°).

*Solution:*

Moving 90° counterclockwise around the unit circle from the positive x-axis brings us to the top of the circle, where the (x,y) coordinates are (0, 1), as shown in the figure.

[Figure: Graph of a circle with angle t, radius of 1, and a terminal side that intersects the circle at the point (0,1).]

Using our definitions of cosine and sine,

    x = cos t = cos(90°) = 0; y = sin t = sin(90°) = 1

The cosine of 90° is 0; the sine of 90° is 1.

**Try It:**

*Problem:*

Find cosine and sine of the angle π.

*Solution:*

cos(π) = − 1, sin(π) = 0

### The Pythagorean Identity

Now that we can define sine and cosine, we will learn how they relate to each other and the unit circle. Recall that the equation for the unit circle is x^2 + y^2 = 1. Because x = cos t and y = sin t, we can substitute for x and y to get cos^2t + sin^2t = 1. This equation, cos^2t + sin^2t = 1, is known as the Pythagorean Identity. See the figure.

[Figure: Graph of an angle t, with a point (x,y) on the unit circle. And equation showing the equivalence of 1, x^2 + y^2, and cos^2 t + sin^2 t.]

We can use the Pythagorean Identity to find the cosine of an angle if we know the sine, or vice versa. However, because the equation yields two solutions, we need additional knowledge of the angle to choose the solution with the correct sign. If we know the quadrant where the angle is, we can easily choose the correct solution.

**Pythagorean Identity:**

The Pythagorean Identity states that, for any real number t,

    cos^2 t + sin^2 t = 1

**How To:**

Given the sine of some angle t and its quadrant location, find the cosine of t.

1. Substitute the known value of sin(t) into the Pythagorean Identity.
2. Solve for cos(t).
3. Choose the solution with the appropriate sign for the x-values in the quadrant where t is located.

**Example 3.**

*Problem:*

If sin(t) = 3/7 and t is in the second quadrant, find cos(t).

*Solution:*

If we drop a vertical line from the point on the unit circle corresponding to t, we create a right triangle, from which we can see that the Pythagorean Identity is simply one case of the Pythagorean Theorem. See the figure.

[Figure: Graph of a unit circle with an angle that intersects the circle at a point with the y-coordinate equal to 3/7.]

Substituting the known value for sine into the Pythagorean Identity,

    cos^2(t) + sin^2(t) = 1; cos^2(t) + 9/49 = 1; cos^2(t) = 40/49; cos (t) = ± sqrt(40/49) = ± sqrt(40)/7 = ± (2sqrt(10))/7

Because the angle is in the second quadrant, we know the x-value is a negative real number, so the cosine is also negative. So
 cos (t) = − (2sqrt(10))/7

**Try It:**

*Problem:*

If cos(t) = 24/25 and t is in the fourth quadrant, find sin (t).

*Solution:*

sin(t) = − 7/25

## Finding Sines and Cosines of Special Angles

We have already learned some properties of the special angles, such as the conversion from radians to degrees. We can also calculate sines and cosines of the special angles using the Pythagorean Identity and our knowledge of triangles.

### Finding Sines and Cosines of 45° Angles

First, we will look at angles of 45° or π/4, as shown in the figure . A 45°–45°–90° triangle is an isosceles triangle, so the x- and y-coordinates of the corresponding point on the circle are the same. Because the x- and y-values are the same, the sine and cosine values will also be equal.

[Figure: Graph of 45 degree angle inscribed within a circle with radius of 1. Equivalence between point (x,y) and (x,x) shown.]

At t = π/4, which is 45 degrees, the radius of the unit circle bisects the first quadrantal angle. This means the radius lies along the line y = x. A unit circle has a radius equal to 1. So, the right triangle formed below the line y = x has sides x and y (y = x), and a radius = 1. See the figure.

[Figure: Graph of circle with pi/4 angle inscribed and a radius of 1.]

From the Pythagorean Theorem we get

    x^2 + y^2 = 1

Substituting y = x, we get

    x^2 + x^2 = 1

Combining like terms we get

    2x^2 = 1

And solving for x, we get

    x^2 = 1/2; x = ± 1/sqrt(2)

In quadrant I, x = 1/sqrt(2).

At t = π/4 or 45 degrees,

    (x,y) = (x,x) = (1/sqrt(2),1/sqrt(2)); x = 1/sqrt(2),y = 1/sqrt(2); cos t = 1/sqrt(2),sin t = 1/sqrt(2)

If we then rationalize the denominators, we get

    cos t = 1/sqrt(2)sqrt(2)/sqrt(2); = sqrt(2)/2; sin t = 1/sqrt(2)sqrt(2)/sqrt(2); = sqrt(2)/2

Therefore, the (x,y) coordinates of a point on a circle of radius 1 at an angle of 45° are (sqrt(2)/2,sqrt(2)/2).

### Finding Sines and Cosines of 30° and 60° Angles

Next, we will find the cosine and sine at an angle of 30°, or π/6. First, we will draw a triangle inside a circle with one side at an angle of 30°, and another at an angle of −30°, as shown in the figure. If the resulting two right triangles are combined into one large triangle, notice that all three angles of this larger triangle will be 60°, as shown in the figure.

[Figure: Graph of a circle with 30 degree angle and negative 30 degree angle inscribed to form a trangle.]

[Figure: Image of two 30/60/90 triangles back to back. Label for hypoteneuse r and side y.]

Because all the angles are equal, the sides are also equal. The vertical line has length 2y, and since the sides are all equal, we can also conclude that r = 2y or y = 1/2r. Since sin t = y,

    sin(π/6) = 1/2r

And since r = 1
 in our unit circle,

    sin(π/6) = 1/2(1); = 1/2

Using the Pythagorean Identity, we can find the cosine value.

    cos^2π/6 + sin^2(π/6) = 1; cos^2(π/6) + (1/2)^2 = 1; cos^2(π/6) = 3/4 Use the square root property .; cos(π/6) = (± sqrt(3))/(± sqrt(4)) = sqrt(3)/2 Since y is positive, choose the positive root .

The (x,y) coordinates for the point on a circle of radius 1 at an angle of 30° are (sqrt(3)/2,1/2).
 At t = π/3
(60°), the radius of the unit circle, 1, serves as the hypotenuse of a 30-60-90 degree right triangle, BAD, as shown in the figure. Angle A has measure 60°. At point B, we draw an angle ABC with measure of 60°. We know the angles in a triangle sum to 180°, so the measure of angle C is also 60°. Now we have an equilateral triangle. Because each side of the equilateral triangle ABC is the same length, and we know one side is the radius of the unit circle, all sides must be of length 1.

[Figure: Graph of circle with an isoceles triangle inscribed.]

The measure of angle ABD is 30°. So, if double, angle ABC is 60°. BD is the perpendicular bisector of AC, so it cuts AC in half. This means that AD is 1/2 the radius, or 1/2. Notice that AD is the x-coordinate of point B, which is at the intersection of the 60° angle and the unit circle. This gives us a triangle BAD with hypotenuse of 1 and side x of length 1/2.

From the Pythagorean Theorem, we get

    x^2 + y^2 = 1

Substituting x = 1/2, we get

    (1/2)^2 + y^2 = 1

Solving for y, we get

    1/4 + y^2 = 1; y^2 = 1 − 1/4; y^2 = 3/4; y = ± sqrt(3)/2

Since t = π/3 has the terminal side in quadrant I where the y-coordinate is positive, we choose y = sqrt(3)/2, the positive value.

At t = π/3 (60°), the (x,y) coordinates for the point on a circle of radius 1 at an angle of 60° are (1/2,sqrt(3)/2), so we can find the sine and cosine.

    (x,y) = (1/2,sqrt(3)/2); x = 1/2,y = sqrt(3)/2; cos t = 1/2,sin t = sqrt(3)/2

We have now found the cosine and sine values for all of the most commonly encountered angles in the first quadrant of the unit circle. the table summarizes these values.

Angle | 0 | π/6, or 30 | π/4, or 45° | π/3, or 60° | π/2, or 90°
Cosine | 1 | sqrt(3)/2 | sqrt(2)/2 | 1/2 | 0
Sine | 0 | 1/2 | sqrt(2)/2 | sqrt(3)/2 | 1

the figure shows the common angles in the first quadrant of the unit circle.

[Figure: Graph of a quarter circle with angles of 0, 30, 45, 60, and 90 degrees inscribed. Equivalence of angles in radians shown. Points along circle are marked.]

### Using a Calculator to Find Sine and Cosine

To find the cosine and sine of angles other than the special angles, we turn to a computer or calculator. Be aware: Most calculators can be set into “degree” or “radian” mode, which tells the calculator the units for the input value. When we evaluate cos(30) on our calculator, it will evaluate it as the cosine of 30 degrees if the calculator is in degree mode, or the cosine of 30 radians if the calculator is in radian mode.

**How To:**

Given an angle in radians, use a graphing calculator to find the cosine.

1. If the calculator has degree mode and radian mode, set it to radian mode.
2. Press the COS key.
3. Enter the radian value of the angle and press the close-parentheses key ")".
4. Press ENTER.

**Example 4.**

*Problem:*

Evaluate cos(5π/3) using a graphing calculator or computer.

*Solution:*

Enter the following keystrokes:

COS
 (5 × π÷3)
 ENTER

    cos(5π/3) = 0.5

We can find the cosine or sine of an angle in degrees directly on a calculator with degree mode. For calculators or software that use only radian mode, we can find the sine of 20°, for example, by including the conversion factor to radians as part of the input:

SIN
 (20 × π÷180)
ENTER

**Try It:**

*Problem:*

Evaluate sin(π/3).

*Solution:*

approximately 0.866025403

## Identifying the Domain and Range of Sine and Cosine Functions

Now that we can find the sine and cosine of an angle, we need to discuss their domains and ranges. What are the domains of the sine and cosine functions? That is, what are the smallest and largest numbers that can be inputs of the functions? Because angles smaller than 0 and angles larger than 2π can still be graphed on the unit circle and have real values of x,y, and r, there is no lower or upper limit to the angles that can be inputs to the sine and cosine functions. The input to the sine and cosine functions is the rotation from the positive x-axis, and that may be any real number.

What are the ranges of the sine and cosine functions? What are the least and greatest possible values for their output? We can see the answers by examining the unit circle, as shown in the figure. The bounds of the x-coordinate are [−1,1]. The bounds of the y-coordinate are also [−1,1]. Therefore, the range of both the sine and cosine functions is [−1,1].

[Figure: Graph of unit circle.]

## Finding Reference Angles

We have discussed finding the sine and cosine for angles in the first quadrant, but what if our angle is in another quadrant? For any given angle in the first quadrant, there is an angle in the second quadrant with the same sine value. Because the sine value is the y-coordinate on the unit circle, the other angle with the same sine will share the same y-value, but have the opposite x-value. Therefore, its cosine value will be the opposite of the first angle’s cosine value.

Likewise, there will be an angle in the fourth quadrant with the same cosine as the original angle. The angle with the same cosine will share the same x-value but will have the opposite y-value. Therefore, its sine value will be the opposite of the original angle’s sine value.

As shown in the figure, angle α has the same sine value as angle t; the cosine values are opposites. Angle β has the same cosine value as angle t; the sine values are opposites.

    sin(t) = sin(α) and cos(t) = − cos(α); sin(t) = − sin(β) and cos(t) = cos(β)

[Figure: Graph of two side by side circles. First graph has circle with angle t and angle alpha with radius r. Second graph has circle with angle t and angle beta inscribed with radius r.]

Recall that an angle’s reference angle is the acute angle, t, formed by the terminal side of the angle t and the horizontal axis. A reference angle is always an angle between 0 and 90°, or 0 and π/2 radians. As we can see from the figure, for any angle in quadrants II, III, or IV, there is a reference angle in quadrant I.

[Figure: Four side by side graphs. First graph shows an angle of t in quadrant 1 in it's normal position. Second graph shows an angle of t in quadrant 2 due to a rotation of pi minus t. Third graph shows an angle of t in quadrant 3 due to a rotation of t minus pi. Fourth graph shows an angle of t in quadrant 4 due to a rotation of two pi minus t.]

**How To:**

Given an angle between 0 and 2π, find its reference angle.

1. An angle in the first quadrant is its own reference angle.
2. For an angle in the second or third quadrant, the reference angle is |π − t| or |180°−t|.
3. For an angle in the fourth quadrant, the reference angle is 2π − t or 360°−t.
4. If an angle is less than 0 or greater than 2π, add or subtract 2π as many times as needed to find an equivalent angle between 0 and 2π.

**Example 5.**

*Problem:*

Find the reference angle of 225° as shown in the figure.

[Figure: Graph of circle with 225 degree angle inscribed.]

*Solution:*

Because 225° is in the third quadrant, the reference angle is

    |(180°−225°)| = | − 45°| = 45°

**Try It:**

*Problem:*

Find the reference angle of 5π/3.

*Solution:*

π/3

## Using Reference Angles

Now let’s take a moment to reconsider the Ferris wheel introduced at the beginning of this section. Suppose a rider snaps a photograph while stopped twenty feet above ground level. The rider then rotates three-quarters of the way around the circle. What is the rider’s new elevation? To answer questions such as this one, we need to evaluate the sine or cosine functions at angles that are greater than 90 degrees or at a negative angle. Reference angles make it possible to evaluate trigonometric functions for angles outside the first quadrant. They can also be used to find (x,y) coordinates for those angles. We will use the reference angle of the angle of rotation combined with the quadrant in which the terminal side of the angle lies.

### Using Reference Angles to Evaluate Trigonometric Functions

We can find the cosine and sine of any angle in any quadrant if we know the cosine or sine of its reference angle. The absolute values of the cosine and sine of an angle are the same as those of the reference angle. The sign depends on the quadrant of the original angle. The cosine will be positive or negative depending on the sign of the x-values in that quadrant. The sine will be positive or negative depending on the sign of the y-values in that quadrant.

**Using Reference Angles to Find Cosine and Sine:**

Angles have cosines and sines with the same absolute value as cosines and sines of their reference angles. The sign (positive or negative) can be determined from the quadrant of the angle.

**How To:**

Given an angle in standard position, find the reference angle, and the cosine and sine of the original angle.

1. Measure the angle between the terminal side of the given angle and the horizontal axis. That is the reference angle.
2. Determine the values of the cosine and sine of the reference angle.
3. Give the cosine the same sign as the x-values in the quadrant of the original angle.
4. Give the sine the same sign as the y-values in the quadrant of the original angle.

**Example 6.**

*Problem:*

1. ⓐ Using a reference angle, find the exact value of cos(150°) and sin (150°).
2. ⓑ Using the reference angle, find cos 5π/4 and sin 5π/4.

*Solution:*

1. ⓐ 150° is located in the second quadrant. The angle it makes with the x-axis is 180° − 150° = 30°, so the reference angle is 30°.

 This tells us that 150° has the same sine and cosine values as 30°, except for the sign. We know that
 cos(30°) = sqrt(3)/2 and sin(30°) = 1/2.

 Since 150° is in the second quadrant, the x-coordinate of the point on the circle is negative, so the cosine value is negative. The y-coordinate is positive, so the sine value is positive.
 cos(150°) = − sqrt(3)/2 and sin(150°) = 1/2
2. ⓑ 5π/4 is in the third quadrant. Its reference angle is 5π/4 − π = π/4. The cosine and sine of π/4 are both sqrt(2)/2. In the third quadrant, both x and y are negative, so:
 cos 5π/4 = − sqrt(2)/2 and sin 5π/4 = − sqrt(2)/2

**Try It:**

*Problem:*

1. ⓐ Use the reference angle of 315° to find cos(315°) and sin(315°).
2. ⓑ Use the reference angle of − π/6 to find cos(− π/6) and sin(− π/6).

*Solution:*

1. ⓐ cos (315°) = sqrt(2)/2, sin (315°) = (–sqrt(2))/2
2. ⓑ cos(− π/6) = sqrt(3)/2,sin(− π/6) = − 1/2

### Using Reference Angles to Find Coordinates

Now that we have learned how to find the cosine and sine values for special angles in the first quadrant, we can use symmetry and reference angles to fill in cosine and sine values for the rest of the special angles on the unit circle. They are shown in the figure. Take time to learn the (x,y) coordinates of all of the major angles in the first quadrant.

[Figure: Special angles and coordinates of corresponding points on the unit circle Graph of unit circle with angles in degrees, angles in radians, and points along the circle inscribed.]

In addition to learning the values for special angles, we can use reference angles to find (x,y) coordinates of any point on the unit circle, using what we know of reference angles along with the identities

    x = cos t y = sin t

First we find the reference angle corresponding to the given angle. Then we take the sine and cosine values of the reference angle, and give them the signs corresponding to the y- and x-values of the quadrant.

**How To:**

Given the angle of a point on a circle and the radius of the circle, find the (x,y) coordinates of the point.

1. Find the reference angle by measuring the smallest angle to the x-axis.
2. Find the cosine and sine of the reference angle.
3. Determine the appropriate signs for x and y
in the given quadrant.

**Example 7.**

*Problem:*

Find the coordinates of the point on the unit circle at an angle of 7π/6.

*Solution:*

We know that the angle 7π/6 is in the third quadrant.

First, let’s find the reference angle by measuring the angle to the x-axis. To find the reference angle of an angle whose terminal side is in quadrant III, we find the difference of the angle and π.

    7π/6 − π = π/6

Next, we will find the cosine and sine of the reference angle:

    cos(π/6) = sqrt(3)/2 sin(π/6) = 1/2

We must determine the appropriate signs for x and y in the given quadrant. Because our original angle is in the third quadrant, where both x and y are negative, both cosine and sine are negative.

    cos(7π/6) = − sqrt(3)/2; sin(7π/6) = − 1/2

Now we can calculate the (x,y) coordinates using the identities x = cos θ and y = sin θ.

The coordinates of the point are (− sqrt(3)/2, − 1/2) on the unit circle.

**Try It:**

*Problem:*

Find the coordinates of the point on the unit circle at an angle of 5π/3.

*Solution:*

(1/2, − sqrt(3)/2)

## Key Equations

Cosine | cos t = x
Sine | sin t = y
Pythagorean Identity | cos^2t + sin^2t = 1

## Key Concepts

- Finding the function values for the sine and cosine begins with drawing a unit circle, which is centered at the origin and has a radius of 1 unit.
- Using the unit circle, the sine of an angle t equals the y-value of the endpoint on the unit circle of an arc of length t whereas the cosine of an angle t equals the x-value of the endpoint. See .
- The sine and cosine values are most directly determined when the corresponding point on the unit circle falls on an axis. See .
- When the sine or cosine is known, we can use the Pythagorean Identity to find the other. The Pythagorean Identity is also useful for determining the sines and cosines of special angles. See .
- Calculators and graphing software are helpful for finding sines and cosines if the proper procedure for entering information is known. See .
- The domain of the sine and cosine functions is all real numbers.
- The range of both the sine and cosine functions is [−1,1].
- The sine and cosine of an angle have the same absolute value as the sine and cosine of its reference angle.
- The signs of the sine and cosine are determined from the x- and y-values in the quadrant of the original angle.
- An angle’s reference angle is the size angle, t,
 formed by the terminal side of the angle t and the horizontal axis. See .
- Reference angles can be used to find the sine and cosine of the original angle. See .
- Reference angles can also be used to find the coordinates of a point on a circle. See .
