# Precalculus 2e, Section 8.3: Polar Coordinates

Chapter 8: Further Applications of Trigonometry

In this section, you will:
- Plot points using polar coordinates.
- Convert from polar coordinates to rectangular coordinates.
- Convert from rectangular coordinates to polar coordinates.
- Transform equations between polar and rectangular forms.
- Identify and graph polar equations by converting to rectangular equations.

Over 12 kilometers from port, a sailboat encounters rough weather and is blown off course by a 16-knot wind (see the figure). How can the sailor indicate his location to the Coast Guard? In this section, we will investigate a method of representing location that is different from a standard coordinate grid.

[Figure: An illustration of a boat on the polar grid.]

## Plotting Points Using Polar Coordinates

When we think about plotting points in the plane, we usually think of rectangular coordinates (x,y) in the Cartesian coordinate plane. However, there are other ways of writing a coordinate pair and other types of grid systems. In this section, we introduce to polar coordinates, which are points labeled (r,θ) and plotted on a polar grid. The polar grid is represented as a series of concentric circles radiating out from the pole, or the origin of the coordinate plane.

The polar grid is scaled as the unit circle with the positive x-axis now viewed as the polar axis and the origin as the pole. The first coordinate r is the radius or length of the directed line segment from the pole. The angle θ, measured in radians, indicates the direction of r. We move counterclockwise from the polar axis by an angle of θ, and measure a directed line segment the length of r in the direction of θ. Even though we measure θ first and then r, the polar point is written with the r-coordinate first. For example, to plot the point (2,π/4), we would move π/4 units in the counterclockwise direction and then a length of 2 from the pole. This point is plotted on the grid in the figure.

[Figure: Polar grid with point (2, pi/4) plotted.]

**Example 1.**

*Problem:*

Plot the point (3,π/2) on the polar grid.

*Solution:*

The angle π/2 is found by sweeping in a counterclockwise direction 90° from the polar axis. The point is located at a length of 3 units from the pole in the π/2 direction, as shown in the figure.

[Figure: Polar grid with point (3, pi/2) plotted.]

**Try It:**

*Problem:*

Plot the point (2, π/3) in the polar grid.

*Solution:*

**Example 2.**

*Problem:*

Plot the point (− 2, π/6) on the polar grid.

*Solution:*

We know that π/6 is located in the first quadrant. However, r = −2. We can approach plotting a point with a negative r in two ways:

1. Plot the point (2,π/6) by moving π/6 in the counterclockwise direction and extending a directed line segment 2 units into the first quadrant. Then retrace the directed line segment back through the pole, and continue 2 units into the third quadrant;
2. Move π/6 in the counterclockwise direction, and draw the directed line segment from the pole 2 units in the negative direction, into the third quadrant.

See the figure(a). Compare this to the graph of the polar coordinate (2,π/6) shown in the figure(b).

[Figure: Two polar grids. Points (2, pi/6) and (-2, pi/6) are plotted. They are reflections across the origin in Q1 and Q3.]

**Try It:**

*Problem:*

Plot the points (3, − π/6) and (2,9π/4) on the same polar grid.

*Solution:*

[Figure: Points (2, 9pi/4) and (3, -pi/6) are plotted in the polar grid.]

## Converting from Polar Coordinates to Rectangular Coordinates

When given a set of polar coordinates, we may need to convert them to rectangular coordinates. To do so, we can recall the relationships that exist among the variables x, y, r, and θ.

    cos θ = x/r → x = rcos θ; sin θ = y/r → y = rsin θ

Dropping a perpendicular from the point in the plane to the x-axis forms a right triangle, as illustrated in the figure. An easy way to remember the equations above is to think of cos θ as the adjacent side over the hypotenuse and sin θ as the opposite side over the hypotenuse.

[Figure: Comparison between polar coordinates and rectangular coordinates. There is a right triangle plotted on the x,y axis. The sides are a horizontal line on the x-axis of length x, a vertical line extending from thex-axis to some point in quadrant 1, and a hypotenuse r extending from the origin to that same point in quadrant 1. The vertices are at the origin (0,0), some point along the x-axis at (x,0), and that point in quadrant 1. This last point is (x,y) or (r, theta), depending which system of coordinates you use.]

**Converting from Polar Coordinates to Rectangular Coordinates:**

To convert polar coordinates (r, θ) to rectangular coordinates (x, y), let

    cos θ = x/r → x = rcos θ

    sin θ = y/r → y = rsin θ

**How To:**

Given polar coordinates, convert to rectangular coordinates.

1. Given the polar coordinate (r,θ), write x = rcos θ and y = rsin θ.
2. Evaluate cos θ and sin θ.
3. Multiply cos θ by r to find the x-coordinate of the rectangular form.
4. Multiply sin θ by r to find the y-coordinate of the rectangular form.

**Example 3.**

*Problem:*

Write the polar coordinates (3,π/2) as rectangular coordinates.

*Solution:*

Use the equivalent relationships.

    x = rcos θ; x = 3cos π/2 = 0; y = rsin θ; y = 3sin π/2 = 3

The rectangular coordinates are (0,3). See the figure.

[Figure: Illustration of (3, pi/2) in polar coordinates and (0,3) in rectangular coordinates - they are the same point!]

**Example 4.**

*Problem:*

Write the polar coordinates (− 2,0) as rectangular coordinates.

*Solution:*

See the figure. Writing the polar coordinates as rectangular, we have

    x = rcos θ; x = −2cos(0) = −2; y = rsin θ; y = −2sin(0) = 0

The rectangular coordinates are also (− 2,0).

[Figure: Illustration of (-2, 0) in polar coordinates and (-2,0) in rectangular coordinates - they are the same point!]

**Try It:**

*Problem:*

Write the polar coordinates (− 1,2π/3) as rectangular coordinates.

*Solution:*

(x,y) = (1/2, − sqrt(3)/2)

## Converting from Rectangular Coordinates to Polar Coordinates

To convert rectangular coordinates to polar coordinates, we will use two other familiar relationships. With this conversion, however, we need to be aware that a set of rectangular coordinates will yield more than one polar point.

**Converting from Rectangular Coordinates to Polar Coordinates:**

Converting from rectangular coordinates to polar coordinates requires the use of one or more of the relationships illustrated in the figure.

    cos θ = x/rorx = rcos θ; sin θ = y/r or y = rsin θ; r^2 = x^2 + y^2; tan θ = y/x

[Figure: A right triangle in the Cartesian coordinate system shows a point (x, y) also as (r, θ). The triangle has sides x, y, and hypotenuse r, with angle θ from the positive x-axis to r.]

**Example 5.**

*Problem:*

Convert the rectangular coordinates (3,3) to polar coordinates.

*Solution:*

We see that the original point (3,3) is in the first quadrant. To find θ, use the formula tan θ = y/x. This gives

    tan θ = 3/3; tan θ = 1; θ = tan^(−1)(1); θ = π/4

To find r, we substitute the values for x and y into the formula r = sqrt(x^2 + y^2). We know that r must be positive, as π/4 is in the first quadrant. Thus

    r = sqrt(3^2 + 3^2); r = sqrt(9 + 9); r = sqrt(18) = 3sqrt(2)

So, r = 3sqrt(2) and θ = π/4, giving us the polar point (3sqrt(2),π/4). See the figure.

[Figure: Illustration of (3rad2, pi/4) in polar coordinates and (3,3) in rectangular coordinates - they are the same point!]

There are other sets of polar coordinates that will be the same as our first solution. For example, the points (− 3sqrt(2), 5π/4) and (3sqrt(2), − 7π/4) will coincide with the original solution of (3sqrt(2), π/4). The point (− 3sqrt(2), 5π/4) indicates a move further counterclockwise by π, which is directly opposite π/4. The radius is expressed as − 3sqrt(2). However, the angle 5π/4 is located in the third quadrant and, as r is negative, we extend the directed line segment in the opposite direction, into the first quadrant. This is the same point as (3sqrt(2), π/4). The point (3sqrt(2), − 7π/4) is a move further clockwise by − 7π/4, from π/4. The radius, 3sqrt(2), is the same.

## Transforming Equations between Polar and Rectangular Forms

We can now convert coordinates between polar and rectangular form. Converting equations can be more difficult, but it can be beneficial to be able to convert between the two forms. Since there are a number of polar equations that cannot be expressed clearly in Cartesian form, and vice versa, we can use the same procedures we used to convert points between the coordinate systems. We can then use a graphing calculator to graph either the rectangular form or the polar form of the equation.

**How To:**

Given an equation in polar form, graph it using a graphing calculator.

1. Change the MODE to POL, representing polar form.
2. Press the Y= button to bring up a screen allowing the input of six equations: r_1, r_2, . . . , r_6.
3. Enter the polar equation, set equal to r.
4. Press GRAPH.

**Example 6.**

*Problem:*

Write the Cartesian equation x^2 + y^2 = 9 in polar form.

*Solution:*

The goal is to eliminate x and y from the equation and introduce r and θ. Ideally, we would write the equation r as a function of θ. To obtain the polar form, we will use the relationships between (x,y) and (r,θ). Since x = rcos θ and y = rsin θ, we can substitute and solve for r.

    (rcos θ)^2 + (rsin θ)^2 = 9; r^2cos^2θ + r^2sin^2θ = 9; r^2(cos^2θ + sin^2θ) = 9; r^2(1) = 9 Substitute cos ^2θ + sin^2θ = 1.; r = ± 3 Use the square root property .

Thus, x^2 + y^2 = 9,r = 3, and r = − 3 should generate the same graph. See the figure.

[Figure: (a) Cartesian form x^2 + y^2 = 9 (b) Polar form r = 3 Plotting a circle of radius 3 with center at the origin in polar and rectangular coordinates. It is the same in both systems.]

To graph a circle in rectangular form, we must first solve for y.

    x^2 + y^2 = 9; y^2 = 9 − x^2; y = ± sqrt(9 − x^2)

Note that this is two separate functions, since a circle fails the vertical line test. Therefore, we need to enter the positive and negative square roots into the calculator separately, as two equations in the form Y_1 = sqrt(9 − x^2) and Y_2 = − sqrt(9 − x^2). Press GRAPH.

**Example 7.**

*Problem:*

Rewrite the Cartesian equation x^2 + y^2 = 6y as a polar equation.

*Solution:*

This equation appears similar to the previous example, but it requires different steps to convert the equation.

We can still follow the same procedures we have already learned and make the following substitutions:

    r^2 = 6y Use x^2 + y^2 = r^2.; r^2 = 6rsin θ Substitute y = rsin θ.; r^2 − 6rsin θ = 0 Set equal to 0 .; r(r − 6sin θ) = 0 Factor and solve .; r = 0 We reject r = 0, as it only represents one point, (0,0).; r = 6sin θ

Therefore, the equations x^2 + y^2 = 6y and r = 6sin θ should give us the same graph. See the figure.

[Figure: (a) Cartesian form x^2 + y^2 = 6y (b) polar form r = 6sin θ Plots of the equations stated above - the plots are the same in both rectangular and polar coordinates. They are circles.]

The Cartesian or rectangular equation is plotted on the rectangular grid, and the polar equation is plotted on the polar grid. Clearly, the graphs are identical.

**Example 8.**

*Problem:*

Rewrite the Cartesian equation y = 3x + 2 as a polar equation.

*Solution:*

We will use the relationships x = rcos θ and y = rsin θ.

    y = 3x + 2; rsin θ = 3rcos θ + 2; rsin θ − 3rcos θ = 2; r(sin θ − 3cos θ) = 2 Isolate r.; r = 2/(sin θ − 3cos θ) Solve for r.

**Try It:**

*Problem:*

Rewrite the Cartesian equation y^2 = 3 − x^2 in polar form.

*Solution:*

r = sqrt(3)

## Identify and Graph Polar Equations by Converting to Rectangular Equations

We have learned how to convert rectangular coordinates to polar coordinates, and we have seen that the points are indeed the same. We have also transformed polar equations to rectangular equations and vice versa. Now we will demonstrate that their graphs, while drawn on different grids, are identical.

**Example 9.**

*Problem:*

Covert the polar equation r = 2sec θ to a rectangular equation, and draw its corresponding graph.

*Solution:*

The conversion is

    r = 2sec θ; r = 2/(cos θ); r cos θ = 2; x = 2

Notice that the equation r = 2sec θ drawn on the polar grid is clearly the same as the vertical line x = 2 drawn on the rectangular grid (see the figure). Just as x = c is the standard form for a vertical line in rectangular form, r = csec θ is the standard form for a vertical line in polar form.

[Figure: (a) Polar grid (b) Rectangular coordinate system Plots of the equations stated above - the plots are the same in both rectangular and polar coordinates. They are lines.]

A similar discussion would demonstrate that the graph of the function r = 2csc θ will be the horizontal line y = 2. In fact, r = ccsc θ is the standard form for a horizontal line in polar form, corresponding to the rectangular form y = c.

**Example 10.**

*Problem:*

Rewrite the polar equation r = 3/(1 − 2cos θ) as a Cartesian equation.

*Solution:*

The goal is to eliminate θ and r, and introduce x and y. We clear the fraction, and then use substitution. In order to replace r with x and y, we must use the expression x^2 + y^2 = r^2.

    r = 3/(1 - 2 cos θ); r(1 - 2(x/r)) = 3; r - 2x = 3 Use cos θ = x/r to eliminate θ; r - 2x = 3; r = 3 + 2x Isolate r; r^2 = (3 + 2x)^2 Square both sides; x^2 + y^2 = (3 + 2x)^2 Use x^2 + y^2 = r^2

The Cartesian equation is x^2 + y^2 = (3 + 2x)^2. However, to graph it, especially using a graphing calculator or computer program, we want to isolate y.

    x^2 + y^2 = (3 + 2x)^2; y^2 = (3 + 2x)^2 − x^2; y = ± sqrt((3 + 2x)^2 − x^2)

When our entire equation has been changed from r and θ to x and y, we can stop, unless asked to solve for y or simplify. See the figure.

[Figure: Plots of the equations stated above - the plots are the same in both rectangular and polar coordinates. They are hyperbolas.]

The “hour-glass” shape of the graph is called a hyperbola. Hyperbolas have many interesting geometric features and applications, which we will investigate further in Analytic Geometry.

In this example, the right side of the equation can be expanded and the equation simplified further, as shown above. However, the equation cannot be written as a single function in Cartesian form. We may wish to write the rectangular equation in the hyperbola’s standard form. To do this, we can start with the initial equation.

    x^2 + y^2 = (3 + 2x)^2; x^2 + y^2 - (3 + 2x)^2 = 0; x^2 + y^2 - (9 + 12x + 4x^2) = 0; x^2 + y^2 - 9 - 12x - 4x^2 = 0; - 3x^2 - 12x + y^2 = 9 Multiply through by - 1; 3x^2 + 12x - y^2 = - 9; 3(x^2 + 4x +) - y^2 = - 9; 3(x^2 + 4x + 4) - y^2 = - 9 + 12 Organize terms to complete the square for x; 3(x + 2)^2 - y^2 = 3; (x + 2)^2 - (y^2)/3 = 1

**Try It:**

*Problem:*

Rewrite the polar equation r = 2sin θ in Cartesian form.

*Solution:*

x^2 + y^2 = 2y or, in the standard form for a circle, x^2 + (y − 1)^2 = 1

**Example 11.**

*Problem:*

Rewrite the polar equation r = sin(2θ) in Cartesian form.

*Solution:*

    r = sin(2θ) Use the double angle identity for sine .; r = 2sin θcos θ Use cos θ = x/r and sin θ = y/r.; r = 2(x/r)(y/r) Simplify .; r = 2xy/(r^2) Multiply both sides by r^2.; r^3 = 2xy; (sqrt(x^2 + y^2))^3 = 2xy As x^2 + y^2 = r^2,r = sqrt(x^2 + y^2).

This equation can also be written as

    (x^2 + y^2)^(3/2) = 2xy or x^2 + y^2 = (2xy)^(2/3)

## Key Equations

Conversion formulas | cos θ = x/r → x = rcos θ; sin θ = y/r → y = rsin θ; r^2 = x^2 + y^2; tan θ = y/x

## Key Concepts

- The polar grid is represented as a series of concentric circles radiating out from the pole, or origin.
- To plot a point in the form (r,θ), θ > 0, move in a counterclockwise direction from the polar axis by an angle of θ, and then extend a directed line segment from the pole the length of r in the direction of θ. If θ is negative, move in a clockwise direction, and extend a directed line segment the length of r in the direction of θ. See .
- If r is negative, extend the directed line segment in the opposite direction of θ. See .
- To convert from polar coordinates to rectangular coordinates, use the formulas x = rcos θ and y = rsin θ. See and .
- To convert from rectangular coordinates to polar coordinates, use one or more of the formulas: cos θ = x/r,sin θ = y/r,tan θ = y/x, and r = sqrt(x^2 + y^2). See .
- Transforming equations between polar and rectangular forms means making the appropriate substitutions based on the available formulas, together with algebraic manipulations. See , , and .
- Using the appropriate substitutions makes it possible to rewrite a polar equation as a rectangular equation, and then graph it in the rectangular plane. See , , and .
